import {pick,shuffle} from "./random";
import type {FlagsTask,Level} from "./types";

export type FlagClue={kind:"seat";a:number;seat:number}|{kind:"before"|"next"|"apart";a:number;b:number};
const animals=["Fuchs","Eule","Hase","Bär","Igel","Otter"];
export function flagOrders(ids:number[]):number[][]{
  if(!ids.length)return [[]];
  return ids.flatMap(id=>flagOrders(ids.filter(n=>n!==id)).map(tail=>[id,...tail]));
}
const optionsBySize=[[],[],[],flagOrders([0,1,2]),flagOrders([0,1,2,3])];
export function flagFits(order:number[],clue:FlagClue){
  const at=order.indexOf(clue.a);
  if(clue.kind==="seat")return at===clue.seat;
  const other=order.indexOf(clue.b);
  if(clue.kind==="before")return at<other;
  if(clue.kind==="next")return at+1===other;
  return Math.abs(at-other)>1;
}
export function flagClueText(names:string[],c:FlagClue){
  if(c.kind==="seat")return `„${names[c.a]}“ hängt auf Platz ${c.seat+1}.`;
  if(c.kind==="apart")return `„${names[c.a]}“ und „${names[c.b]}“ hängen nicht nebeneinander.`;
  return `„${names[c.a]}“ hängt ${c.kind==="next"?"direkt links":"links"} von „${names[c.b]}“.`;
}
export const matchingFlags=(count:number,clues:FlagClue[])=>optionsBySize[count].filter(order=>clues.every(c=>flagFits(order,c)));
export const flagSeats=(orders:number[][],id:number)=>[...new Set(orders.map(order=>order.indexOf(id)))].sort((a,b)=>a-b);

export function flagChain(level:Level):Omit<FlagsTask,"id"|"skillId"|"level">{
  const count=level<=2?3:4;
  const names=shuffle(animals).slice(0,count);
  const original=pick(optionsBySize[count]);
  const focus=pick(original);
  const cards:FlagClue[]=[];
  original.forEach((a,i)=>{
    cards.push({kind:"seat",a,seat:i});
    original.slice(i+1).forEach((b,j)=>{
      cards.push({kind:"before",a,b});
      if(j===0)cards.push({kind:"next",a,b});
      if(j>0 && level>=3)cards.push({kind:"apart",a,b});
    });
  });
  const retained=[pick(cards.filter(card=>{
    const n=flagSeats(matchingFlags(count,[card]),focus).length;
    return n>=2 && n<count;
  }))];
  if(level>=3){
    const first=matchingFlags(count,retained);
    const extra=cards.filter(c=>{
      const choices=first.filter(order=>flagFits(order,c));
      return choices.length<first.length && flagSeats(choices,focus).length>=2;
    });
    if(extra.length)retained.push(pick(extra));
  }
  const trial=matchingFlags(count,retained);
  const alternatives=flagSeats(trial,focus).length;
  const removed=pick(cards.filter(c=>flagSeats(trial.filter(o=>flagFits(o,c)),focus).length<alternatives));
  const all=[...retained,removed];
  const start=[...pick(optionsBySize[count].filter(order=>all.some(c=>!flagFits(order,c))))];
  return {format:"flag-chain",names,focus,retained,removed,start,
    question:"Wie kann die Wimpelkette beim Klassenfest hängen?",
    hint:"Die Plätze zählen von links nach rechts. Bei „direkt links“ darf kein anderer Wimpel dazwischen hängen.",
    solution:"Nach dem Wegnehmen einer Hinweiskarte bleiben mehr Anordnungen möglich. Prüfe jede Kette mit den übrigen Karten."};
}
