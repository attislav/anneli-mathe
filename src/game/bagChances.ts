import {pick,randInt,shuffle} from "./random";
import type {BagChanceTask,Level} from "./types";
export type Bag={total:number;stars:number};
export type BagChanceData={bags:[Bag,Bag];changedBag:0|1;delta:1|-1};
export function changedBags(task:BagChanceData):[Bag,Bag]{
  return task.bags.map((bag,i)=>({...bag,stars:bag.stars+(i===task.changedBag?task.delta:0)})) as [Bag,Bag];
}
export const chanceWinner=(bags:Bag[])=>{
  const diff=bags[0].stars*bags[1].total-bags[1].stars*bags[0].total;
  return diff===0?2:diff>0?0:1;
};
export function copyIssue(bags:Bag[],copies:number[]){
  if(copies.length!==2||copies.some((v,i)=>!Number.isInteger(v)||v<1||v*bags[i].total>24))return "Nutze ganze Beutelbilder mit höchstens 24 Plättchen auf jeder Seite.";
  if(copies[0]*bags[0].total!==copies[1]*bags[1].total)return "Zähle alle Plättchen links und rechts. Lege Kopien dazu, bis beide Seiten gleich viele Plättchen zeigen.";
  return null;
}
export function chanceIssue(bags:Bag[],copies:number[],counts:string[],winner:number){
  const copy=copyIssue(bags,copies);if(copy)return copy;
  for(const [i,bag] of bags.entries())if(!/^\d+$/.test(counts[i])||Number(counts[i])!==copies[i]*bag.stars)
    return "Prüfe die Sterne in allen Beutelbildern von "+(i===0?"A":"B")+". Ein ganzes Bild zählt jedes Mal gleich.";
  return winner===chanceWinner(bags)?null:"Jetzt sind die Gesamtzahlen gleich. Wo siehst du mehr Sterne? Gleich viele Sterne bedeuten gleiche Chancen.";
}
export function bagChances(level:Level):Omit<BagChanceTask,"id"|"level"|"skillId">{
  const pair=pick(level===1?[[2,4],[3,6]]:level<=3?[[2,4],[3,6],[4,8],[2,3]]:[[4,6],[6,8],[3,8],[4,8]]);
  const totals=shuffle(pair);
  const bags=totals.map(total=>({total,stars:randInt(level===1?1:0,level===1?total-1:total)})) as [Bag,Bag];
  const changedBag=pick([0,1] as const),bag=bags[changedBag];
  const delta=bag.stars===0?1:bag.stars===bag.total?-1:pick([-1,1] as const);
  const t={bags,changedBag,delta};
  const outcomes=["Beutel A","Beutel B","beide Beutel gleich gut"];
  const common=Array.from({length:24},(_,i)=>i+1).find(n=>totals.every(t=>n%t===0))!;
  const explain=(set:Bag[])=>set.map(b=>b.stars*(common/b.total)).join(" und ")+" Sterne bei jeweils "+common+" Plättchen → "+outcomes[chanceWinner(set)]+".";
  return {...t,format:"bag-chances",question:"Aus welchem Beutel ziehst du eher einen Stern?",
    hint:"Alle Plättchen sind gleich gut zu ziehen. Kopiere ganze Beutelbilder, bis du auf beiden Seiten gleich viele Plättchen vergleichen kannst.",
    solution:"Zuerst: "+explain(bags)+" Nach dem Tausch: "+explain(changedBags(t))};
}
