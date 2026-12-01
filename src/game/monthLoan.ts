import {pick,randInt} from "./random";
import {mondayOf,utcDay} from "./weekly";
import type {Level,MonthLoanTask} from "./types";

export const pickupDays=(boundary:number)=>[boundary-3,boundary-2,boundary-1];
export const calendarDate=(day:number)=>new Date(day*86400000);
export const loanMonth=(day:number)=>calendarDate(day).toLocaleDateString("de-DE",{month:"long",year:"numeric",timeZone:"UTC"});

export function loanReturn(task:Pick<MonthLoanTask,"nights"|"closed">,pickup:number){
  const planned=pickup+task.nights;
  let actual=planned;
  while(task.closed.includes(actual))actual++;
  return {planned,actual,nights:actual-pickup};
}

export function monthRows(start:number,end:number):Array<Array<number|null>>{
  const rows:Array<Array<number|null>>=[];
  for(let monday=mondayOf(start);monday<=end;monday+=7)
    rows.push(Array.from({length:7},(_,i)=>monday+i<start||monday+i>end?null:monday+i));
  return rows;
}

export function monthLoan(level:Level):Omit<MonthLoanTask,"id"|"skillId"|"level">{
  const year=pick([2024,2025,2026,2027,2028]);
  const month=pick(level===1?[4,6,9,11]:[1,2,2,3,4,5,6,7,8,9,10,11,12]);
  const boundary=utcDay(year,month+1,1);
  const nights=randInt(3,3+level);
  const closedStart=pick(pickupDays(boundary))+nights;
  const closed=Array.from({length:level>=3?2:1},(_,i)=>closedStart+i);
  return {format:"month-loan",boundary,nights,closed,
    question:"Wann bringst du das Buch über den Monatswechsel zurück?",
    hint:"Der Abholtag ist dein Start. Erst am nächsten Tag ist eine Nacht vergangen.",
    solution:"Zähle für jede Nacht einen Kalendertag weiter. Ist die Bücherei am geplanten Rückgabetag zu, nimm den nächsten geöffneten Tag."};
}
