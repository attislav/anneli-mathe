import { practiceLevel, type PracticeChallenge } from "./adaptive";
import { LabSession } from "./lab";
import { freshLabMaterial, materialHash } from "./freshLabMaterial";
import { normalizeSearch } from "./labSearch";
import { uid } from "./random";
import { getSkill } from "./skills";
import { noCarrySkill, withoutCarry, type PracticeChoice } from "./withoutCarry";
import { activeProfileId, masteryOf, needsProfilePick, readSave } from "./state";
import type { Format, Task } from "./types";
import { gradeWorlds, type Grade } from "./worlds";

const arithmeticWords = [
  { words: "hunderterraum hundert addition subtraktion zehner übergang", skills: [noCarrySkill.id] },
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
  private constructor(owner:string, readonly grade:Grade, readonly skill:string, readonly size:1|5|10, challenge:PracticeChallenge, previous?:number, readonly fixed?:PracticeChoice) {
    const history:Format[]=[];
    const seen=new Set<string>();
    super(owner,size,number=>{
      const level=fixed?.level ?? practiceLevel(masteryOf(readSave(),skill),challenge);
      const ctx={level,position:size===1?undefined:number-1,avoid:history.slice(-2)};
      const create=():Task=>{
        let draft=fixed ? withoutCarry(ctx,fixed.mode) : getSkill(skill).gen(ctx);
        if(fixed) {
          for(let i=0;i<30 && "term" in draft && draft.term && seen.has(draft.term);i++) draft=withoutCarry(ctx,fixed.mode);
        }
        return {...draft,id:uid(),skillId:skill,level};
      };
      const task=previous===undefined?create():freshLabMaterial(create,previous);
      if(fixed && "term" in task && task.term) seen.add(task.term);
      history.push(task.format);
      previous=materialHash(task);
      return task;
    },challenge,!!fixed);
  }
  static fixedHundred(owner:string, choice:PracticeChoice) {
    const save=readSave();
    if(activeProfileId()!==owner || needsProfilePick() || !save.profile) return null;
    return new PathSkillRound(owner,save.grade,noCarrySkill.id,10,"auto",undefined,choice);
  }
  static start(owner:string,skill:string,size:1|5,challenge:PracticeChallenge="auto", topicGrade?:Grade) {
    const save=readSave();
    if(activeProfileId()!==owner || needsProfilePick() || !save.profile ||
      !isPathSkill(topicGrade ?? save.grade,skill)) return null;
    return new PathSkillRound(owner,save.grade,skill,size,challenge);
  }
  close(){this.closed=true;}
  private current(){return !this.closed && activeProfileId()===this.owner && readSave().grade===this.grade;}
  override answer(id:string,ok:boolean,hint?:string, given?:string){return this.current()?super.answer(id,ok,hint,given):this.state;}
  override advance(id:string){return this.current()?super.advance(id):this.state;}
  replay(){return this.current()?new PathSkillRound(this.owner,this.grade,this.skill,this.size,this.challenge,materialHash(this.state.task),this.fixed):null;}
}
