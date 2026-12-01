import { pick, randInt } from "./random";
import type { ColumnTask, Level } from "./types";

export const placeNames = ["Einer","Zehner","Hunderter","Tausender"];
export const placeLetters = ["E","Z","H","T"];
export const digitAt = (value: number, place: number) => Math.floor(value/10**place)%10;
export const placesFor = (top:number, bottom:number, minus:boolean) =>
  String(minus ? top : top+bottom).length;

/** Kleine Stellen, die keinen eigenen Vorrat mehr haben, werden nacheinander aufgefüllt. */
export function donorFor(upper: number[], place: number, needed: number) {
  if (upper[place] >= needed) return -1;
  return upper.findIndex((digit,index) => index > place && digit > 0);
}

export function unbundle(upper: number[], donor: number): number[] {
  const next = [...upper];
  next[donor]--;
  next[donor-1] += 10;
  return next;
}

export function writtenColumns(top:number, bottom:number, minus:boolean) {
  const count = placesFor(top,bottom,minus);
  let upper = Array.from({length:count},(_,i)=>digitAt(top,i));
  let carry = 0;
  const steps: string[] = [];
  for (let place=0; place<count; place++) {
    const b = digitAt(bottom,place);
    if (minus) {
      for (let donor=donorFor(upper,place,b); donor>=0; donor=donorFor(upper,place,b)) {
        steps.push(`Tausche 1 ${placeNames[donor]} in 10 ${placeNames[donor-1]}.`);
        upper = unbundle(upper,donor);
      }
      steps.push(`${placeNames[place]}: ${upper[place]} − ${b} = ${upper[place]-b}.`);
    } else {
      const sum=upper[place]+b+carry;
      steps.push(`${placeNames[place]}: ${upper[place]} + ${b}${carry?" + 1":""} = ${sum}.${sum>=10?` Schreibe ${sum%10}, übertrage 1 ${placeNames[place+1]}.`:""}`);
      carry=Math.floor(sum/10);
    }
  }
  return steps;
}

function columnOperands(level:Level) {
  if (level===5 && randInt(0,2)===0) {
    const a=randInt(201,899);
    return [a,1000-a];
  }
  const carryOnes = level===2 || level>=4;
  const carryTens = level>=3;
  const ones=randInt(carryOnes?2:1,carryOnes?9:7);
  const bOnes=carryOnes?randInt(10-ones,9):randInt(0,9-ones);
  const tens=randInt(carryTens?3:1,carryTens?9:6);
  const incoming=Number(carryOnes);
  const bTens=carryTens?randInt(Math.max(1,10-tens-incoming),9):randInt(1,9-tens-incoming);
  const a=100*(level===1?0:randInt(1,5))+tens*10+ones;
  const b=100*(level>=3?pick([0,1,2,3]):0)+bTens*10+bOnes;
  return [a,b];
}

export function columnMath(level:Level, minus:boolean):Omit<ColumnTask,"id"|"skillId"|"level"> {
  let [a,b]=columnOperands(level);
  if (minus && level>=4 && randInt(0,2)===0) {
    const total=100*randInt(3,level===5?10:9);
    b=randInt(11,total-11);
    a=total-b;
  }
  const top=minus?a+b:a, bottom=b;
  const term=`${top} ${minus?"−":"+"} ${bottom}`;
  return {format:"column-math",top,bottom,minus,
    question:`Rechne ${term} untereinander.`,
    hint:"Schreibe die Einer unter die Einer und die Zehner unter die Zehner. Beginne rechts.",
    solution:writtenColumns(top,bottom,minus).join(" ")+` Ergebnis: ${term} = ${minus?top-bottom:top+bottom}.`};
}
