import assert from "node:assert/strict";
import {createElement,useState} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {cellLabel,countTrail,inspectTrail,trailIssue} from "../src/game/countTrail";
import {CountTrail} from "../src/lesson/CountTrail";
import type {CountTrailTask} from "../src/game/types";
import {taskControls} from "./task-controls";
import {makeLabTask} from "../src/game/lab";
import {findNode} from "../src/game/worlds";
const found=new Set();
for(const level of [1,2,3,4,5] as const)for(let k=0;k<200;k++){
 const task=countTrail(level),fault=inspectTrail(task.second,task.trail);
 assert.notEqual(task.first.length,task.second.length);
 assert.equal(new Set(task.first).size,task.first.length);
 assert.equal(new Set(task.second).size,task.second.length);
 const bad=task.second.filter(c=>task.trail.filter(n=>n===c).length!==1);
 assert.deepEqual(bad,fault.cell===null?[]:[fault.cell]);assert.ok(task.trail.every(n=>task.second.includes(n)));
 assert.equal(trailIssue(task,fault.kind,fault.cell,String(task.second.length)),null);
 assert.ok(trailIssue(task,fault.kind,fault.cell,String(task.second.length+1)));
 found.add(fault.kind);
}
assert.equal(found.size,3);
for(const trail of [[0,3,8],[0,8],[0,8,3,8]]){
 const task:CountTrailTask={...countTrail(1),first:[1,5,7,9],second:[0,3,8],trail,id:"s",skillId:"zaehlweg",level:1};
 const fault=inspectTrail(task.second,task.trail);
 let frame=0;const votes:boolean[]=[];
 function Visit(){
  const [status,setStatus]=useState<"ask"|"right">("ask");
  const view=CountTrail({task,status,onAnswer:ok=>{votes.push(ok);if(ok)setStatus("right");}});
  const ui=taskControls(view),mark=fault.cell===null?"":"Plättchen "+cellLabel(fault.cell)+
   (fault.kind==="fehlt"?", ohne Schrittnummer":", Schritte "+trail.flatMap((n,i)=>n===fault.cell?[i+1]:[]).join(" und "));
  const actions=[...["Plättchen A2","Plättchen A2, eingesammelt",...task.first.map(n=>"Plättchen "+cellLabel(n))].map(l=>()=>ui.tap(l)),
   ()=>ui.enter("Anzahl der Plättchen","4"),()=>ui.tap("Eigene Zählung prüfen"),()=>ui.tap("Nächster Schritt"),()=>ui.tap("Zurück"),()=>ui.tap("Ganze Spur zeigen"),
   ()=>ui.tap(fault.kind==="richtig"?"Jedes genau einmal":fault.kind==="fehlt"?"Ein Plättchen fehlt im Zählweg":"Eines wurde doppelt gezählt"),
   ...(mark?[()=>ui.tap(mark)]:[]),()=>ui.enter("Anzahl der Plättchen","3"),()=>ui.tap("Fremden Zählweg prüfen")];
  if(frame<actions.length){actions[frame++]();return null;}return view;
 }
 const html=renderToStaticMarkup(createElement(Visit));assert.deepEqual(votes,[true]);assert.match(html,/liegen 3 Plättchen/);
}
const original:CountTrailTask={...countTrail(1),first:[0,1,3,7,9,13,16],second:[1,3,6,8,9,14],bundle:5,level:1,id:"r",skillId:"zaehlweg"};
const reveal=renderToStaticMarkup(createElement(CountTrail,{task:original,status:"reveal",onAnswer:()=>{}}));
assert.match(reveal,/5 \+ 2 = 7 Plättchen/);assert.doesNotMatch(reveal,/Zählweg hat/);
assert.equal(makeLabTask("countTrail").format,"count-trail");assert.ok(findNode("start-8")?.node.skills.includes("zaehlweg"));
console.log("Alle drei Zählspuren an vollständigen Materialbildern, Gruppenbildung, Rücknahme, Korrektur und Gesamtzahl geprüft.");
