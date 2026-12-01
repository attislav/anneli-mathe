import {pick,randInt,shuffle} from "./random";
import type {Level,QueueTask} from "./types";
const names=["Ada","Ben","Cem","Dora","Emma","Finn","Ida","Jona","Lina","Miro","Nora","Timo"];
export type QueueProblem={line:string[]; place:number; frontAtBottom:boolean; newcomer:string; pivot:string; side:"vor"|"hinter"; leaving:string|null};
export function chooseGap(task:QueueProblem,gap:number){
  const pivot=task.line.indexOf(task.pivot);
  return Number.isInteger(gap)&&gap>=0&&gap<=task.line.length&&(task.side==="vor"?gap<=pivot:gap>pivot);
}
export function changedLine(task:QueueProblem,gap:number){
  const result=[...task.line];result.splice(gap,0,task.newcomer);
  return result.filter(name=>name!==task.leaving);
}
export function queueResult(task:QueueProblem,gap:number){
  const order=changedLine(task,gap),target=task.line[task.place-1],place=order.indexOf(target)+1;
  return {order,target,place,behind:order.length-place};
}
export function queueLine(level:Level):Omit<QueueTask,"id"|"skillId"|"level">{
  const count=level<=2?randInt(4,5):randInt(6,8),draw=shuffle(names),line=draw.slice(0,count);
  const place=randInt(1,count),side=pick(["vor","hinter"] as const);
  // Mindestens zwei erlaubte Lücken lassen eine eigene Entscheidung zu.
  const pivot=line[side==="vor"?randInt(1,count-1):randInt(0,count-2)];
  const leaving=level>=3?pick(line.filter(name=>name!==line[place-1])):null;
  return {line,place,side,pivot,leaving,newcomer:draw[count],frontAtBottom:level>=2&&pick([true,false]),format:"queue-line",
    question:"Wer steht wo in der Fotoreihe?",hint:"Beginne am Stern. Der Platz am Stern ist Platz 1, und vor diesem Kind steht niemand.",
    solution:"Zähle vom Stern aus. Der Platz ist immer um eins größer als die Anzahl der Kinder davor. Die neue Fotoreihe findest du unten."};
}
