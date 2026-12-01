import { pick, randInt, shuffle } from "./random";
import type { Level, RodMeasureTask } from "./types";

export type RodKind = "short" | "long";
export type RodError = "gap" | "overlap" | "start";
export type RodMaterial = {
  object: string; start: number; length: number; short: number; long: number;
  repairUnit: RodKind; error: RodError; shift: number; reasons: number[];
};
export const rodNames:Record<RodKind,string> = {short:"kurze",long:"lange"};
export const errorLabels:Record<RodError,string> = {
  start:"Die Reihe beginnt neben der Startmarke.",
  gap:"Zwischen zwei Stäben bleibt eine Lücke.",
  overlap:"Zwei Stäbe liegen ein Stück übereinander.",
};
export const reasons = [
  "Ein langer Stab deckt mehr von derselben Kante ab. Darum reichen weniger lange Stäbe.",
  "Beim zweiten Messen ist die Kante kürzer geworden.",
  "Wenn ich am anderen Ende mit dem Zählen anfange, ändert sich die Anzahl der Stäbe.",
];

export function properRow(start: number, length: number, width: number) {
  return Array.from({length:length/width},(_,i)=>start+i*width);
}

export function inspectRow(start:number,length:number,width:number,placed:number[]):RodError|"short"|"long"|"ok" {
  if (!placed.length) return "short";
  const sorted=[...placed].sort((a,b)=>a-b);
  if (sorted[0] !== start) return "start";
  for (let i=1;i<sorted.length;i++) {
    const expected=sorted[i-1]+width;
    if (sorted[i] > expected) return "gap";
    if (sorted[i] < expected) return "overlap";
  }
  const end=sorted[sorted.length-1]+width;
  return end<start+length ? "short" : end>start+length ? "long" : "ok";
}

export function misplacedRow(task:RodMaterial) {
  const clean=properRow(task.start,task.length,task[task.repairUnit]);
  return clean.map((n,i)=>task.error==="start" || i===clean.length-1 ? n+task.shift : n);
}

export function rodMeasure(level:Level):Omit<RodMeasureTask,"id"|"skillId"|"level"> {
  const [short,long] = level<3 ? [2,4] : pick([[2,3],[2,4],[3,6]]);
  const common = long%short===0 ? long : long*short;
  const length = common*randInt(2,level===1?2:3);
  const start = level<3 ? 1 : randInt(1,3);
  const error = pick<RodError>(["gap","overlap","start"]);
  const repairUnit=pick<RodKind>(["short","long"]);
  const sign = error==="start" ? pick([-1,1]) : error==="gap" ? 1 : -1;
  const maxShift = Math.min(level>=4?2:1,repairUnit==="short"?short-1:long-1,sign<0&&error==="start"?start:3);
  const shift = sign*randInt(1,maxShift);
  return {format:"rod-measure",object:pick(["Buchkante","Kante einer Malkiste","Kante eines Bretts"]),start,length,short,long,repairUnit,error,shift,reasons:shuffle([0,1,2]),
    question:"Wie viele Messstäbe passen an dieselbe Kante?",
    hint:"Beginne genau an der Startmarke. Jeder Stab schließt an das Ende des vorigen an.",
    solution:`Die Kante ist ${length/short} kurze Stäbe oder ${length/long} lange Stäbe lang. Ein längerer Stab deckt mehr von derselben Kante ab.`};
}
