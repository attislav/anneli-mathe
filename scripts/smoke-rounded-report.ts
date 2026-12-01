import assert from "node:assert/strict";
import {createElement,useState} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {roundedReport,roundingIssue,roundingRange,roundValue} from "../src/game/roundedReport";
import {RoundedReport} from "../src/lesson/RoundedReport";
import {taskControls} from "./task-controls";
import {makeLabTask} from "../src/game/lab";
import {findNode} from "../src/game/worlds";
import type {RoundedReportTask} from "../src/game/types";

for(const limit of [100,300,1000])for(const unit of [10,100] as const){
  const anchors=Array.from({length:limit/unit+1},(_,i)=>i*unit);
  const inverse=new Map(anchors.map(a=>[a,[] as number[]]));
  for(let n=0;n<=limit;n++){
    const nearest=anchors.reduce((best,a)=>Math.abs(a-n)<=Math.abs(best-n)?a:best);
    assert.equal(roundValue(n,unit),nearest);
    inverse.get(nearest)!.push(n);
  }
  for(const [a,values] of inverse)assert.deepEqual(roundingRange(a,unit,limit),[values[0],values.at(-1)]);
}
const task:RoundedReportTask={...roundedReport(1),unit:10,limit:100,counts:[25,44],reported:70,id:"test",skillId:"rundenDeuten",level:1};
assert.ok(roundingIssue(task,false,["20","40","60"])?.includes("Mitte"));assert.equal(roundingIssue(task,false,["30","40","70"]),null);
assert.ok(roundingIssue(task,true,["65","75"]));assert.ok(roundingIssue(task,true,["66","74"])?.includes("eine Zahl weniger"));
assert.equal(roundingIssue(task,true,["65","74"]),null);
assert.ok(roundingIssue({...task,reported:0},true,["-1","4"])?.includes("innerhalb"));
assert.ok(roundingIssue({...task,reported:1000,limit:1000},true,["995","1001"])?.includes("innerhalb"));
for(const level of [1,2,3,4,5] as const)for(let i=0;i<80;i++){
  const t=roundedReport(level),r=t.counts.map(n=>roundValue(n,t.unit));
  assert.ok(!r.includes(t.reported)&&r[0]+r[1]<=t.limit);
  assert.equal(roundingIssue(t,false,[...r,r[0]+r[1]].map(String)),null);
  assert.equal(roundingIssue(t,true,roundingRange(t.reported,t.unit,t.limit).map(String)),null);
}
let frame=0;const votes:boolean[]=[];
function Visit(){
  const [status,setStatus]=useState<"ask"|"wrong"|"right">("ask");
  const view=RoundedReport({task,status,onAnswer:(ok,hint)=>{votes.push(ok);if(!ok)assert.ok(hint);setStatus(ok?"right":"wrong");}});
  const ui=taskControls(view);
  const actions=[()=>ui.enter("Tag 1 gerundet","30"),()=>ui.enter("Tag 2 gerundet","40"),()=>ui.enter("Beide Tage ungefähr zusammen","69"),()=>ui.tap("Überschlag prüfen"),
    ()=>setStatus("ask"),()=>ui.enter("Beide Tage ungefähr zusammen","70"),()=>ui.tap("Überschlag prüfen"),()=>ui.enter("Zahl zum Ausprobieren","75"),
    ()=>ui.enter("Kleinste mögliche Anzahl","65"),()=>ui.enter("Größte mögliche Anzahl","74"),()=>ui.tap("Grenzen prüfen")];
  if(frame<actions.length){actions[frame++]();return null;}return view;
}
renderToStaticMarkup(createElement(Visit));assert.deepEqual(votes,[false,true]);
assert.equal(makeLabTask("roundReport").format,"rounded-report");
assert.deepEqual(findNode("klasse3-runden",3)?.node.skills,[task.skillId]);
console.log("Rundung und inverse Bereiche einschließlich 0, 1000 und exakter Mitte; Überschlag, freie Probe, Korrektur und Pfad geprüft.");
