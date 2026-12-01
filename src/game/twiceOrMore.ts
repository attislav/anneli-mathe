import {pick,randInt} from "./random";
import type {Level,TwiceTask} from "./types";
export type TwiceData={base:number;red:number;blue:number};
export function relations(red:number,blue:number){
  return [blue===red+2,blue===2*red] as const;
}
export function builtIssue(base:number,amounts:number[]){
  if(amounts[0]!==base+2)return "Bei „zwei mehr“ bleiben die ersten "+base+" liegen. Lege genau zwei einzelne Plättchen dazu.";
  if(amounts[1]!==base*2)return "Bei „doppelt so viele“ brauchst du zwei gleich große Mengen. Wie viele Plättchen hat deine erste Menge?";
  return null;
}
export function compareIssue(task:TwiceData,markers:number[],difference:string,claims:boolean[]){
  if(new Set(markers).size!==task.red||markers.length!==task.red||markers.some(n=>!Number.isInteger(n)||n<0||n>=task.blue))return "Markiere in der blauen Reihe genau so viele, wie in der Ausgangsreihe liegen. Welche blauen bleiben übrig?";
  const left=task.blue-task.red;
  if(!/^\d+$/.test(difference)||Number(difference)!==left)return "Zähle die unmarkierten blauen Plättchen. Das sind die zusätzlichen Plättchen.";
  const ok=relations(task.red,task.blue);
  if(claims[0]!==ok[0])return "Für „zwei mehr“ müssen genau zwei zusätzliche Plättchen übrig sein.";
  if(claims[1]!==ok[1])return "Für „doppelt so viele“ müssen die übrigen noch einmal genau so viele sein wie in der Ausgangsreihe.";
  return null;
}
export function twiceOrMore(level:Level):Omit<TwiceTask,"id"|"level"|"skillId">{
  const base=randInt(3,level===1?5:level<4?7:10);
  const type=pick(["both","add","double","none"]);
  const candidates=Array.from({length:level<=2?5:9},(_,i)=>i+1).filter(n=>n!==2&&n!==base);
  const red=type==="both"?2:pick(candidates),blue=type==="both"||type==="add"?red+2:type==="double"?red*2:pick([red,red+1,red+3].filter(n=>n!==red*2));
  const [add,twice]=relations(red,blue);
  const text=add&&twice?"Beide Sätze stimmen.":add?"Nur „zwei mehr“ stimmt.":twice?"Nur „doppelt so viele“ stimmt.":"Keiner der beiden Sätze stimmt.";
  return {format:"twice-more",base,red,blue,question:"Was ist der Unterschied zwischen „zwei mehr“ und „doppelt so viele“?",
    hint:"„Zwei mehr“ fügt zwei einzelne Plättchen hinzu. Beim Verdoppeln kommt die ganze Ausgangsmenge noch einmal dazu.",
    solution:"Aus "+base+" werden mit zwei zusätzlichen Plättchen "+(base+2)+", beim Verdoppeln "+2*base+". Im neuen Bild sind "+(blue-red)+" blaue Plättchen zusätzlich da. "+text};
}
