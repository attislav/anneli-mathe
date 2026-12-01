import {pick,randInt,shuffle} from "./random";
import type {Level,SumGapTask} from "./types";
export type SumGapProblem={names:[string,string];total:number;gap:number;larger:0|1;giver:0|1;gift:number};
export function cardAmount(n:number){return n+" "+(n===1?"Karte":"Karten");}
export function originalAmounts(t:SumGapProblem):[number,number]{
  const small=(t.total-t.gap)/2,large=small+t.gap;
  return t.larger===0?[large,small]:[small,large];
}
export function afterGift(t:SumGapProblem):[number,number]{
  const counts=originalAmounts(t);
  counts[t.giver]-=t.gift;counts[1-t.giver]+=t.gift;
  return counts;
}
export function allot(t:SumGapProblem,amounts:number[],left:number,right:number){
  const next=[amounts[0]+left,amounts[1]+right];
  return next.every(n=>Number.isInteger(n)&&n>=0)&&next[0]+next[1]<=t.total?next:amounts;
}
export function allocationIssue(t:SumGapProblem,amounts:number[]){
  const used=amounts[0]+amounts[1];
  if(used!==t.total)return "Schau in die Mitte. Alle "+t.total+" Karten sollen in den zwei Umschlägen liegen.";
  if(amounts[t.larger]-amounts[1-t.larger]!==t.gap)return t.gap===0?"Beide Umschläge sollen gleich viele Karten enthalten.":
    t.names[t.larger]+" soll "+cardAmount(t.gap)+" mehr bekommen. Vergleiche beide Mengen und schiebe Karten um.";
  return null;
}
export function sumGap(level:Level):Omit<SumGapTask,"id"|"skillId"|"level">{
  const names=shuffle(["Mina","Paula","Sami","Robin","Kaya","Felix"]).slice(0,2) as [string,string];
  const small=randInt(level<=2?3:6,level<=2?8:level===3?15:30),gap=randInt(0,level<=2?4:level===3?8:15);
  return {names,total:small*2+gap,gap,larger:pick([0,1] as const),giver:pick([0,1] as const),gift:randInt(1,level<=2?2:5),format:"sum-gap",
    question:"Wie viele Sammelkarten gehören in jeden Umschlag?",hint:"Lege zuerst die zusätzlichen Karten in den passenden Umschlag. Verteile die übrigen gleichmäßig.",
    solution:"Der Überschuss gehört in den größeren Umschlag. Die übrigen Karten lassen sich gleichmäßig verteilen. Beim Schenken bleibt die Gesamtzahl gleich."};
}
