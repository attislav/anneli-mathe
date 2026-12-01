import { practiceLevel, type PracticeChallenge } from "./adaptive";
import { LabSession } from "./lab";
import { freshLabMaterial, materialHash } from "./freshLabMaterial";
import { normalizeSearch } from "./labSearch";
import { uid } from "./random";
import { getSkill } from "./skills";
import { activeProfileId, masteryOf, needsProfilePick, readSave } from "./state";
import type { Format, Task } from "./types";
import { gradeWorlds, type Grade } from "./worlds";

const arithmeticWords = [
  { words: "plus addition addieren zusammenrechnen", skills: ["plus20","zehnerPlus","einerPlus","schriftPlus","spaltenPlus"] },
  { words: "minus subtraktion subtrahieren abziehen wegnehmen", skills: ["plus20","zehnerPlus","einerPlus","schriftMinus","spaltenMinus"] },
  { words: "mal malnehmen multiplizieren multiplikation einmaleins 1x1 1×1", skills: ["malVerstehen","malReihen","malZerlegen","kernaufgaben","malSach","teilprodukte","malOderGeteilt"] },
  { words: "teilen geteilt division dividieren aufteilen", skills: ["verteilen","geteilt","umkehr","teilquotienten","malOderGeteilt"] },
];

export function pathTopics(grade: Grade, query="") {
  const known=new Map<string,{id:string;title:string;labels:Set<string>}>();
  const terms=normalizeSearch(query).split(" ").filter(Boolean);
  const groups=gradeWorlds(grade).map(world=>{
    const topics:string[]=[];
    for (const node of world.nodes) for (const id of node.skills) {
      if (!known.has(id)) {
        known.set(id,{id,title:getSkill(id).title,labels:new Set()});
        topics.push(id);
      }
      const {labels}=known.get(id)!;
      labels.add(world.name);
      labels.add(node.title);
    }
    return {world:world.id,name:world.name,topics};
  });
  return groups.map(group=>({...group,topics:group.topics.flatMap(id=>{
    const {title,labels}=known.get(id)!;
    const aliases=arithmeticWords.filter(entry=>entry.skills.includes(id)).map(entry=>entry.words);
    const text=normalizeSearch([title,...labels,...aliases].join(" "));
    return terms.every(t=>text.includes(t))?[{id,title}]:[];
  })})).filter(group=>group.topics.length);
}

export const pathSkillHref=(id:string)=>"/labor/thema/?k="+encodeURIComponent(id);
export const isPathSkill=(grade:Grade,id:string)=>gradeWorlds(grade).some(w=>w.nodes.some(n=>n.skills.includes(id)));

export class PathSkillRound extends LabSession {
  private closed=false;
  private constructor(owner:string, readonly grade:Grade, readonly skill:string, readonly size:1|5, challenge:PracticeChallenge, previous?:number) {
    const history:Format[]=[];
    super(owner,size,number=>{
      const level=practiceLevel(masteryOf(readSave(),skill),challenge);
      const create=():Task=>({...getSkill(skill).gen({level,position:size===1?undefined:number-1,avoid:history.slice(-2)}),id:uid(),skillId:skill,level});
      const task=previous===undefined?create():freshLabMaterial(create,previous);
      history.push(task.format);
      previous=materialHash(task);
      return task;
    },challenge);
  }
  static start(owner:string,skill:string,size:1|5,challenge:PracticeChallenge="auto") {
    const save=readSave();
    if(activeProfileId()!==owner || needsProfilePick() || !save.profile ||
      !isPathSkill(save.grade,skill)) return null;
    return new PathSkillRound(owner,save.grade,skill,size,challenge);
  }
  close(){this.closed=true;}
  private current(){return !this.closed && activeProfileId()===this.owner && readSave().grade===this.grade;}
  override answer(id:string,ok:boolean,hint?:string){return this.current()?super.answer(id,ok,hint):this.state;}
  override advance(id:string){return this.current()?super.advance(id):this.state;}
  replay(){return this.current()?new PathSkillRound(this.owner,this.grade,this.skill,this.size,this.challenge,materialHash(this.state.task)):null;}
}
