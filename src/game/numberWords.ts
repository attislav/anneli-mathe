import {pick,shuffle} from "./random";
import type {Level,NumberWordTask} from "./types";

const single=["null","eins","zwei","drei","vier","fünf","sechs","sieben","acht","neun"];
const teens=["zehn","elf","zwölf","dreizehn","vierzehn","fünfzehn","sechzehn","siebzehn","achtzehn","neunzehn"];
const tens=["","","zwanzig","dreißig","vierzig","fünfzig","sechzig","siebzig","achtzig","neunzig"];
export function wordParts(value:number):string[]{
  if(!Number.isInteger(value)||value<0||value>99)throw new RangeError("Zahlwort außerhalb von 0 bis 99");
  if(value<10)return [single[value]];
  if(value<20)return [teens[value-10]];
  const one=value%10,ten=tens[Math.floor(value/10)];
  return one===0?[ten]:[one===1?"ein":single[one],"und",ten];
}
export const numberWord=(value:number)=>wordParts(value).join("");
export type NumberWordData={read:number;build:number;cards:string[]};
export function readingIssue(task:NumberWordData,ten:string,one:string){
  const t=Math.floor(task.read/10),u=task.read%10;
  if(ten===String(t)&&one===String(u))return null;
  if(t!==u&&ten===String(u)&&one===String(t))return "Die Stellen sind vertauscht. Links schreibst du die Zehner, rechts die Einer.";
  return task.read>=20&&u!==0?"Lies das Ende des Wortes für die Zehner. Vor „und“ steht die Anzahl der einzelnen Einer.":"Prüfe, wie viele ganze Zehner in diesem Zahlwort stecken und wie viele einzelne Einer übrig sind.";
}
export function writingIssue(value:number,chosen:string[]){
  const expected=wordParts(value);
  if(chosen.length===expected.length&&expected.every((p,i)=>chosen[i]===p))return null;
  if(expected.length===1)return "Für diese Zahl gibt es hier eine ganze Wortkarte. Prüfe Zehner und einzelne Einer am Bild.";
  if(chosen[0]!==expected[0])return value%10===1?"Bei einem einzelnen Einer vor „und“ beginnt das Wort mit „ein“.":"Beginne mit dem Wort für die einzelnen Einer.";
  if(chosen[1]!=="und")return "Verbinde die Einer und die Zehner mit „und“.";
  return "Prüfe das Wort am Ende. Es steht für die Anzahl der Zehnerstangen.";
}
export function numberWords(level:Level):Omit<NumberWordTask,"id"|"level"|"skillId">{
  const candidates=Array.from({length:100},(_,i)=>i).filter(i=>level===1?i>=21&&i<50&&i%10>0:level===2?i>=20:i>=0);
  const read=pick(candidates),reverse=(read%10)*10+Math.floor(read/10);
  const build=reverse!==read&&candidates.includes(reverse)&&pick([false,true])?reverse:pick(candidates.filter(n=>n!==read));
  const parts=wordParts(build);
  const alternatives=[...wordParts(read),...wordParts(reverse===build?read:reverse),...wordParts((build+10)%100),
    ...wordParts((build+1)%100),...(build%10===1?["eins"]:[]),...shuffle([...teens,...tens.slice(2),...single])];
  const cards=shuffle([...new Set([...parts,...alternatives])].slice(0,level===1?6:8));
  return {format:"number-words",read,build,cards,
    question:"Welche Zahl steht in diesem Wort?",hint:"Im Zahlwort steht oft zuerst der Einer. In der Stellentafel steht der Zehner links.",
    solution:numberWord(read)+" = "+read+". Das neue Bild zeigt "+Math.floor(build/10)+" Zehner und "+build%10+" Einer: "+numberWord(build)+"."};
}
