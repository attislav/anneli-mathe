import {pick,randInt} from "./random";
import type {Level,MiddleTask} from "./types";
export type MiddleData={left:number;right:number;nextLeft:number;nextRight:number;knownLeft:boolean};
export function middlePoints(left:number,right:number){
  const sum=left+right,lower=Math.floor(sum/2);
  return sum%2===0?[lower]:[lower,lower+1];
}
export function approachIssue(t:MiddleData,jumps:number[],choice:"one"|"between"){
  const moved=jumps.reduce((sum,n)=>sum+n,0),gap=t.right-t.left-2*moved;
  if(gap>1)return "Beide Figuren können noch gleich viele Schritte aufeinander zugehen.";
  if(gap<0||jumps.some(n=>!Number.isInteger(n)||n<=0))return "Die Figuren dürfen sich beim Annähern nicht überholen.";
  if((choice==="one")!==(gap===0))return gap===0?"Beide Figuren stehen auf derselben Zahl.":"Zwischen den Figuren liegt jetzt nur ein Schritt. Die genaue Mitte liegt dazwischen.";
  return null;
}
export function mirrorIssue(t:MiddleData,answer:string){
  const target=t.knownLeft?t.nextRight:t.nextLeft;
  if(/^\d+$/.test(answer)&&Number(answer)===target)return null;
  const mid=middlePoints(t.nextLeft,t.nextRight);
  return mid.length===1?"Zähle vom bekannten Tor bis zur Mitte. Gehe von der Mitte auf der anderen Seite gleich viele Schritte weiter.":
    "Die genaue Mitte liegt zwischen zwei Zahlen. Zähle bis zur nahen Mittelzahl. Gehe von der anderen Mittelzahl gleich viele Schritte nach außen.";
}
export function numberMiddle(level:Level):Omit<MiddleTask,"id"|"level"|"skillId">{
  const limit=level<=2?20:100;
  const gap=level===1?2*randInt(2,5):randInt(3,level===2?10:16);
  const left=randInt(0,limit-gap),right=left+gap;
  const otherGaps=Array.from({length:level<=2?7:13},(_,i)=>i+3).filter(n=>n!==gap&&(level>1||n%2===0));
  const nextGap=pick(otherGaps),nextLeft=randInt(0,limit-nextGap),nextRight=nextLeft+nextGap,knownLeft=pick([true,false]);
  const next=middlePoints(nextLeft,nextRight);
  return {format:"number-middle",left,right,nextLeft,nextRight,knownLeft,question:"Wo ist die genaue Mitte zwischen zwei Zahlen?",
    hint:"Gehen beide Seiten gleich weit, bleibt die Mitte zwischen ihnen. Bei zwei benachbarten Zahlen liegt sie auf der Lücke.",
    solution:"Zwischen "+left+" und "+right+" liegt die Mitte "+(gap%2===0?"bei "+middlePoints(left,right)[0]:"zwischen "+middlePoints(left,right).join(" und "))+". Im neuen Plan gehören die Tore "+nextLeft+" und "+nextRight+" zur Mitte "+(next.length===1?"bei "+next[0]:"zwischen "+next.join(" und "))+"."};
}
