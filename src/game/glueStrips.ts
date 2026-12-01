import {pick,randInt} from "./random";
import type {GlueTask,Level} from "./types";
export type GlueData={lengths:number[];maxGlue:number;extension:number;nextGlue:number};
export function stripLayout(lengths:number[],joints:number[]){
  const starts:number[]=[],double:number[]=[];
  let end=0;
  lengths.forEach((length,i)=>{
    const overlap=i===0?0:joints[i-1];
    const start=end-overlap;
    starts.push(start);
    for(let n=start;n<end;n++)double.push(n);
    end=start+length;
  });
  return {starts,double,end};
}
export function glueIssue(task:GlueData,joints:number[],marked:number[],length:string){
  if(joints.length!==task.lengths.length-1||joints.some(n=>!Number.isInteger(n)||n<1||n>task.maxGlue))return "Lege zuerst jede Klebestelle. Die beiden Streifen sollen sich dort überdecken.";
  const {double,end}=stripLayout(task.lengths,joints);
  if(marked.some(n=>!double.includes(n)))return "An einem markierten Zentimeter liegt nur eine Papierlage. Schau, wo wirklich zwei Streifen übereinanderliegen.";
  if(double.some(n=>!marked.includes(n)))return "Schau unter jede Klebestelle: Markiere jedes Zentimeterstück mit zwei Papierlagen.";
  if(!/^\d+$/.test(length)||Number(length)!==end)return "Addiere die Streifenlängen. Ziehe jede doppelt gezählte Klebestelle einmal ab.";
  return null;
}
export function extensionIssue(task:GlueData,length:string){
  const wanted=task.extension+task.nextGlue;
  if(/^\d+$/.test(length)&&Number(length)===wanted)return null;
  return "Der neue Streifen soll das Band um "+task.extension+" cm verlängern. Dazu braucht er noch "+task.nextGlue+" cm, die auf dem alten Band liegen.";
}
export function glueStrips(level:Level):Omit<GlueTask,"id"|"level"|"skillId">{
  const count=level<=2?2:level===3?pick([2,3]):3,maxGlue=level<=2?2:3;
  const lengths=Array.from({length:count},()=>randInt(level<=2?4:6,level<=2?10:12));
  const extension=randInt(2,level<=2?6:9),nextGlue=randInt(1,level<=2?2:3);
  return {format:"glue-strips",lengths,maxGlue,extension,nextGlue,
    question:"Wie lang wird dein geklebtes Papierband?",hint:"Unter jeder Klebestelle liegen zwei Papierlagen auf derselben Länge.",
    solution:"Im Streifenbild siehst du die doppelt belegten Zentimeter. Jeder zählt für die Bandlänge nur einmal. Die Rechnung darunter gehört zu deiner Lage."};
}
