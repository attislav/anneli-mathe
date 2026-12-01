import {pick,randInt} from "./random";
import type {Level,RobotTask} from "./types";
export type RobotMaterial={slow:number;fast:number;headStart:number;newStart:number;signals:number;names:[string,string]};
export function robotPositions(task:RobotMaterial,lead:number,tick:number):[number,number]{
  return [task.fast*tick,lead+task.slow*tick];
}
export function catchSignal(task:RobotMaterial,lead:number){
  for(let i=1;i<=task.signals;i++){const [a,b]=robotPositions(task,lead,i);if(a>=b)return i;}
  return null;
}
export function robotProof(task:RobotMaterial,answer:number|null,first:string,second:string){
  const at=catchSignal(task,task.newStart);
  if(answer!==at)return "Vergleiche immer die beiden Plätze beim selben Signal. Suche das erste Signal mit Gleichstand oder Führung.";
  const positions=robotPositions(task,task.newStart,at??task.signals);
  if(![first,second].every((n,i)=>/^\d+$/.test(n)&&Number(n)===positions[i]))return "Rechne für beide Roboter mit derselben Signalzahl. Beim vorderen Roboter kommt der Startplatz dazu.";
  return null;
}
export function robotPace(level:Level):Omit<RobotTask,"id"|"skillId"|"level">{
 const signals=level<=2?4:6,slow=randInt(1,level<=2?3:6),gain=randInt(1,level<=2?2:4),fast=slow+gain;
 const headStart=randInt(1,signals*gain);
 const newStart=pick(Array.from({length:signals*gain+gain},(_,i)=>i+1).filter(n=>n!==headStart&&Math.ceil(n/gain)!==Math.ceil(headStart/gain)));
 const names:[string,string]=pick<[string,string]>([["Karo","Punkt"],["Punkt","Karo"]]);
 return {slow,fast,headStart,newStart,signals,names,format:"robot-pace",question:"Wann holt der schnellere Bodenroboter auf?",
  hint:"Bei jedem Signal fahren beide gleichzeitig. Vergleiche ihre Plätze nach dem ganzen Sprung.",
  solution:"Der hintere Roboter rückt bei jedem Signal um die Differenz der Schrittweiten näher. Prüfe, wann er zum ersten Mal gleichauf oder vorne liegt."};
}
