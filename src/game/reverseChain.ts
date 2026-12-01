import {pick,randInt} from "./random";
import type {ChainTask,Level} from "./types";

export type Operation = {kind:"add"|"subtract"|"multiply"|"divide";amount:number};
export type ChainData = {machines:Operation[];start:number;newStart:number};
const signs={add:"+",subtract:"−",multiply:"·",divide:":"};
const opposite={add:"subtract",subtract:"add",multiply:"divide",divide:"multiply"} as const;
export const ruleText=(rule:Operation)=>`${signs[rule.kind]} ${rule.amount}`;
export const undoRule=(rule:Operation):Operation=>({kind:opposite[rule.kind],amount:rule.amount});
export function applyRule(input:number,rule:Operation){
  switch(rule.kind){
    case "add":return input+rule.amount;
    case "subtract":return input-rule.amount;
    case "multiply":return input*rule.amount;
    case "divide":return input/rule.amount;
  }
}
export function chainValues(start:number,rules:Operation[]){
  const values=[start];
  for(const rule of rules)values.push(applyRule(values[values.length-1],rule));
  return values;
}
export function chainIssue(task:ChainData,completed:number,selected:number,backwards:boolean,entry:string){
  const index=task.machines.length-1-completed;
  if(selected!==index)return `Beginne bei deiner letzten Zahl und gehe zur Maschine direkt davor. Jetzt ist Maschine ${index+1} dran.`;
  if(!backwards)return `Die Maschine rechnet vorwärts ${ruleText(task.machines[index])}. Womit machst du das rückgängig?`;
  const values=chainValues(task.start,task.machines);
  if(!/^\d+$/.test(entry)||Number(entry)!==values[index])return `Rechne von ${values[index+1]} rückwärts mit ${ruleText(undoRule(task.machines[index]))}.`;
  return null;
}

export function reverseChain(level:Level):Omit<ChainTask,"id"|"level"|"skillId">{
  const a=randInt(2,level<=2?5:9),b=pick([2,3,4,5,6].filter(n=>n!==a));
  const add:Operation={kind:"add",amount:a},minus:Operation={kind:"subtract",amount:b};
  const factor=level===5?3:2;
  const times:Operation={kind:"multiply",amount:factor},divide:Operation={kind:"divide",amount:factor};
  const choices:Operation[][]=level===1?[[add,minus],[minus,add],[add,{kind:"add",amount:b}]]:
    level<=3?[[add,times],[times,minus],[divide,add],[minus,divide]]:
    [[add,times,minus],[minus,divide,add],[times,add,minus],[divide,add,{kind:"multiply",amount:2}]];
  const machines=pick(choices);
  const limit=level===1?20:level===2?40:100;
  const origins=Array.from({length:limit+1},(_,n)=>n).filter(n=>
    chainValues(n,machines).every(value=>Number.isInteger(value)&&value>=0&&value<=limit));
  const start=pick(origins),newStart=pick(origins.filter(n=>n!==start));
  const values=chainValues(start,machines),next=chainValues(newStart,machines);
  const backward=[...machines].reverse().map((rule,i)=>{
    const at=machines.length-i;
    return `${values[at]} ${ruleText(undoRule(rule))} = ${values[at-1]}`;
  });
  return {format:"reverse-chain",machines,start,newStart,question:`Die Maschinen enden bei ${values.at(-1)}. Finde den Start rückwärts.`,
    hint:"Beginne am Ziel. Mache die letzte Maschine zuerst rückgängig. Arbeite dich dann bis zum Start vor.",
    solution:`Rückwärts: ${backward.join(", ")}. Mit dem neuen Start geht es vorwärts: ${next.join(" → ")}.`};
}
