import {pick,randInt} from "./random";
import type {Level,TareTask} from "./types";
export const bowlNames=["die kleine Schüssel","die große Schüssel"] as const;
export const tareSteps=(level:Level)=>level===1?[100,50]:level===2?[100,50,10]:level===3?[100,50,10,5]:[100,50,10,5,1];
export const scaleReading=(bowl:number,contents:number,tared:boolean)=>contents+(tared?0:bowl);
export function secondWeighing(task:Pick<TareTask,"bowls"|"portion"|"difference">,first:0|1){
  const other=1-first;
  const contents=task.portion+task.difference;
  return {other,contents,full:task.bowls[other]+contents,comparison:Math.sign(task.difference)};
}
export function tareScale(level:Level):Omit<TareTask,"id"|"skillId"|"level">{
  const increment=tareSteps(level).at(-1)!;
  const portion=level===1?pick([100,150,200,250]):randInt(Math.ceil(95/increment),Math.floor((160+level*25)/increment))*increment;
  const light=level<=2?pick([50,100,150]):randInt(35,110);
  const heavier=light+pick([60,80,100,150]);
  const gap=level<=2?pick([10,20,50]):randInt(5,45);
  return {format:"tare-scale",bowls:[light,heavier],portion,difference:pick([-gap,0,gap]),ingredient:pick(["Haferflocken","Reis","Mehl"]),
    question:"Wie viel steckt wirklich in der Schüssel?",
    hint:"Ohne Tara zeigt die Waage Schüssel und Inhalt zusammen an. Die Tarataste setzt die Anzeige bei leerer Schüssel auf null.",
    solution:"Für das Gewicht des Inhalts ziehst du vom Gesamtgewicht das Gewicht der leeren Schüssel ab."};
}
