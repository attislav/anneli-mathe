import {pick,randInt,shuffle} from "./random";
import type {CountTrailTask,Level} from "./types";
export type CountCase="richtig"|"fehlt"|"doppelt";
export type CountMaterial={first:number[];second:number[];trail:number[];bundle:5|10};
export const cellLabel=(cell:number)=>"ABCDE"[cell%5]+(1+Math.floor(cell/5));
export function inspectTrail(cells:number[],trail:number[]):{kind:CountCase;cell:number|null}{
  const missing=cells.find(c=>!trail.includes(c));
  if(missing!==undefined)return {kind:"fehlt",cell:missing};
  const repeated=trail.find((c,i)=>trail.indexOf(c)<i);
  return repeated===undefined?{kind:"richtig",cell:null}:{kind:"doppelt",cell:repeated};
}
export function trailIssue(task:CountMaterial,kind:CountCase|null,cell:number|null,total:string){
  const fault=inspectTrail(task.second,task.trail);
  if(kind!==fault.kind)return "Spiele die Zählspur zurück. Hat jedes Plättchen genau eine Schrittnummer?";
  if(kind!=="richtig"&&cell!==fault.cell)return kind==="fehlt"?"Suche das Plättchen ohne Schrittnummer.":"Suche ein Plättchen mit zwei Schrittnummern.";
  if(!/^\d+$/.test(total)||Number(total)!==task.second.length)return "Wie viele Plättchen liegen wirklich auf dem Feld? Zähle jedes genau einmal.";
  return null;
}
export function countTrail(level:Level):Omit<CountTrailTask,"id"|"skillId"|"level">{
  const min=level<3?6:level===3?10:15,max=level<3?10:level===3?15:22;
  const count=randInt(min,max),next=pick(Array.from({length:max-min+1},(_,i)=>min+i).filter(n=>n!==count));
  const cells=Array.from({length:25},(_,i)=>i),first=shuffle(cells).slice(0,count).sort((a,b)=>a-b);
  const second=shuffle(cells).slice(0,next).sort((a,b)=>a-b),trail=shuffle(second);
  const kind=pick(["richtig","fehlt","doppelt"] as const);
  if(kind==="fehlt")trail.splice(randInt(0,trail.length-1),1);
  if(kind==="doppelt")trail.splice(randInt(0,trail.length),0,pick(trail));
  return {first,second,trail,bundle:level>=4?10:5,format:"count-trail",question:"Ist wirklich jedes Plättchen genau einmal gezählt?",
    hint:"Tippe jedes Plättchen einmal an. Im neuen Bild steht an jedem besuchten Plättchen seine Schrittnummer.",
    solution:"Ein richtiger Zählweg besucht jedes Plättchen genau einmal. Vergleiche die Schrittnummern und die wirkliche Anzahl."};
}
