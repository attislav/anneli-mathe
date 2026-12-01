import assert from "node:assert/strict";
import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {calendarDate,loanReturn,monthRows,pickupDays,monthLoan} from "../src/game/monthLoan";
import {utcDay} from "../src/game/weekly";
import {findNode} from "../src/game/worlds";
import {makeLabTask} from "../src/game/lab";
import {MonthLoan} from "../src/lesson/MonthLoan";
import type {MonthLoanTask} from "../src/game/types";

assert.ok(findNode("schloss-14",2)?.node.skills.includes("monatswechsel"));
assert.equal(makeLabTask("monthLoan").format,"month-loan");
for(const year of [1900,2000,2024,2025,2028,2100])for(let month=1;month<=12;month++){
  const boundary=utcDay(year,month+1,1);
  const lastDay=new Date(Date.UTC(year,month,0)).getUTCDate();
  assert.deepEqual(pickupDays(boundary).map(d=>calendarDate(d).getUTCDate()),[lastDay-2,lastDay-1,lastDay]);
  for(const [start,end] of [[boundary-7,boundary-1],[boundary,boundary+10]]){
    const rows=monthRows(start,end);
    assert.deepEqual(rows.flat().filter(x=>x!==null),Array.from({length:end-start+1},(_,i)=>start+i));
    for(const week of rows)week.forEach((day,i)=>{if(day!==null)assert.equal((calendarDate(day).getUTCDay()+6)%7,i);});
  }
}
for(const level of [1,2,3,4,5] as const)for(let i=0;i<100;i++){
  const t=monthLoan(level),days=pickupDays(t.boundary);
  const outcomes=days.map(d=>{
    const report=loanReturn(t,d);
    assert.ok(report.planned>=t.boundary);
    assert.equal(report.planned-d,t.nights);
    assert.ok(!t.closed.includes(report.actual));
    for(let n=report.planned;n<report.actual;n++)assert.ok(t.closed.includes(n));
    return report.nights;
  });
  assert.ok(outcomes.includes(t.nights) && outcomes.some(n=>n>t.nights));
}
const boundary=utcDay(2024,3,1);
const t:MonthLoanTask={...monthLoan(2),boundary,nights:3,closed:[boundary,boundary+1],id:"d",skillId:"monatswechsel",level:2};
assert.deepEqual(loanReturn(t,boundary-3),{planned:boundary,actual:boundary+2,nights:5});
assert.deepEqual(loanReturn(t,boundary-1),{planned:boundary+2,actual:boundary+2,nights:3});
const solution=renderToStaticMarkup(createElement(MonthLoan,{task:t,status:"reveal",onAnswer(){}}));
assert.match(solution,/Februar 2024/);assert.match(solution,/März 2024/);
assert.match(solution,/5 Nächte/);
console.log("Monatswechsel: alle Monatslängen, Schaltjahre, Wochenraster, erlaubte Abholtage, geschlossene und offene Rückgabetage geprüft.");
