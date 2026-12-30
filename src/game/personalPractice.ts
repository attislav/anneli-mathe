import {LabSession} from "./lab";
import {foundationSelected,gradeTwoSkills,gradeThreeSkills,rateableForGrade,ratingSkills,type RatingSkill} from "./parentRatings";
import {shuffle,uid} from "./random";
import {getSkill} from "./skills";
import {activeProfileId,masteryOf,readSave,type SaveState} from "./state";
import type {Level,Task} from "./types";

export type PersonalStep={skill:RatingSkill; role:"Zum Einstieg"|"Zum Üben"|"Zum Entdecken"; reason:string};
export const ratingTitle=(id:string)=>Object.hasOwn(ratingSkills,id)?ratingSkills[id as keyof typeof ratingSkills]:getSkill(id).title;
export function personalPlan(save:SaveState,now=Date.now()):PersonalStep[] {
  const featured=save.grade===3?[...gradeThreeSkills,...gradeTwoSkills.filter(skill=>foundationSelected(save,skill))]:gradeTwoSkills;
  const since=now/1000-42*86400;
  const observed=save.log.filter(row=>!row.p && !row.challenge && row.t>=since && row.t<=Math.ceil(now/1000)).map(row=>row.s);
  const extra=[...Object.keys(save.parentRatings),...observed].filter(id=>rateableForGrade(save.grade,id));
  const shuffled=shuffle([...new Set([...featured,...extra])]);
  const candidates=shuffled.map(skill=>{
    const history=save.log.filter(entry=>entry.s===skill&&!entry.p&&!entry.challenge);
    const recent=history.filter(entry=>entry.t>=since && entry.t<=Math.ceil(now/1000)).slice(-6);
    const latest=recent.slice(-3);
    const latestMisses=latest.filter(entry=>entry.ok===0).length;
    const lastFour=recent.slice(-4);
    return {skill,rating:save.grade===3&&gradeTwoSkills.includes(skill)?"practice":save.parentRatings[skill],seen:history.length,last:history.at(-1)?.t??0,
      repeated:latest.length===3&&latestMisses>=2,latestMisses,
      oftenRight:lastFour.length>=3&&lastFour.filter(entry=>entry.ok===1).length/lastFour.length>=0.75};
  });
  type Candidate=typeof candidates[number];
  const take=(score:(c:Candidate)=>number)=>{
    const sorted=[...candidates].sort((a,b)=>score(b)-score(a));
    const chosen=sorted[0];candidates.splice(candidates.indexOf(chosen),1);return chosen;
  };
  const targeted=candidates.some(c=>c.rating==="practice"||c.repeated)
    ? take(c=>(c.rating==="practice"?10:0)+(c.repeated?3+c.latestMisses:0)) : null;
  const warm=take(c=>(c.rating==="familiar"?8:0)+(c.oftenRight?5:0)+(c.seen?1:0)
    -(c.rating==="practice"||c.repeated?4:0)+(c.skill===(save.grade===3?"hunderter":"freunde10")?0.1:0));
  const practice=targeted??take(()=>0);
  const discover=[...candidates].sort((a,b)=>Number(!!a.seen)-Number(!!b.seen)||Number(!!a.rating)-Number(!!b.rating)||a.last-b.last)[0];
  return [
    {skill:warm.skill,role:"Zum Einstieg",reason:warm.rating==="familiar"?"Dieses Thema ist dir laut deiner Familie vertraut.":
      warm.oftenRight?"Hier hast du zuletzt oft gleich richtig geantwortet.":warm.seen?"So eine Aufgabe hast du schon ausprobiert.":"Damit kannst du in die Runde starten."},
    {skill:practice.skill,role:"Zum Üben",reason:practice.rating==="practice"?"Deine Familie hat dieses Thema zum Üben ausgewählt.":
      practice.repeated?"Hier hat die erste Antwort zuletzt mehrmals noch nicht gepasst.":practice.seen?"Heute kannst du dieses Thema noch einmal üben.":"Hier kannst du etwas ausprobieren."},
    {skill:discover.skill,role:"Zum Entdecken",reason:discover.seen?"Jetzt kommt zur Abwechslung ein anderes Thema.":"Dazu gibt es für dich noch keinen Übungsversuch."},
  ];
}
export function personalTask(skillId:RatingSkill,save:SaveState):Task {
  const initial=save.mastery[skillId]===undefined && save.parentRatings[skillId]!=="familiar"
    ? 1 : masteryOf(save,skillId);
  const level=Math.min(5,Math.max(1,Math.round(initial))) as Level;
  return {...getSkill(skillId).gen({level,avoid:[]}),id:uid(),skillId,level};
}
export class PersonalRound extends LabSession{
  private closed=false;
  private readonly grade=readSave().grade;
  private constructor(owner:string,readonly plan:PersonalStep[]){
    super(owner,plan.length,number=>personalTask(plan[number-1].skill,readSave()));
  }
  static start(owner:string){
    if(activeProfileId()!==owner||!readSave().profile)return null;
    return new PersonalRound(owner,personalPlan(readSave()));
  }
  close(){this.closed=true;}
  override answer(id:string,correct:boolean,hint?:string, given?:string){return this.closed||readSave().grade!==this.grade?this.state:super.answer(id,correct,hint,given);}
  override advance(id:string){return this.closed||readSave().grade!==this.grade?this.state:super.advance(id);}
}
