import assert from "node:assert/strict";
import {createElement,useState} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {robotPace,robotPositions,catchSignal,robotProof} from "../src/game/robotPace";
import {RobotPace} from "../src/lesson/RobotPace";
import type {RobotTask} from "../src/game/types";
import {taskControls} from "./task-controls";
import {makeLabTask} from "../src/game/lab";
import {findNode} from "../src/game/worlds";
const results=new Set<string>();
for(const level of [1,2,3,4,5] as const)for(let k=0;k<200;k++){
 const t=robotPace(level),first=catchSignal(t,t.headStart);
 assert.ok(first&&first>=1&&first<=t.signals);
 assert.notEqual(first,catchSignal(t,t.newStart));
 for(const lead of [t.headStart,t.newStart]){
  let a=0,b=lead,winner:number|null=null;
  for(let i=1;i<=t.signals;i++){a+=t.fast;b+=t.slow;assert.deepEqual(robotPositions(t,lead,i),[a,b]);if(winner===null&&a>=b)winner=i;}
  assert.equal(winner,catchSignal(t,lead));
 }
 const at=catchSignal(t,t.newStart),[x,y]=robotPositions(t,t.newStart,at??t.signals);
 results.add(at===null?"outside":x===y?"tie":"passed");
 assert.equal(robotProof(t,at,String(x),String(y)),null);
 assert.ok(robotProof(t,at,String(x+1),String(y)));
}
assert.equal(results.size,3);
for(const [newStart,which,a,b] of [[2,"Signal 1",4,4],[9,"Bis zum letzten Signal noch nicht",16,17]] as const){
 const task:RobotTask={...robotPace(1),names:["Karo","Punkt"],fast:4,slow:2,headStart:3,newStart,signals:4,skillId:"gleichschritt",level:1,id:"r"};
 let frame=0;const votes:boolean[]=[];
 function Visit(){
  const [status,setStatus]=useState<"ask"|"right">("ask");
  const view=RobotPace({task,status,onAnswer:ok=>{votes.push(ok);if(ok)setStatus("right");}});
  const ui=taskControls(view);
  const actions=[()=>ui.tap("Beide ein Signal weiter"),()=>ui.tap("Ein Signal zurück"),()=>ui.tap("Beide ein Signal weiter"),()=>ui.tap("Beide ein Signal weiter"),()=>ui.tap("Dieses Signal prüfen"),
  ()=>ui.tap(which),()=>ui.enter("Platz Karo",String(a)),()=>ui.enter("Platz Punkt",String(b)),()=>ui.tap("Vorhersage und Beleg prüfen")];
  if(frame<actions.length){actions[frame++]();return null;}return view;
 }
 const html=renderToStaticMarkup(createElement(Visit));assert.deepEqual(votes,[true]);assert.match(html,/Neuer Versuch/);
}
assert.equal(makeLabTask("robotPace").format,"robot-pace");assert.ok(findNode("klasse3-roboter",3)?.node.skills.includes("gleichschritt"));
console.log("Bodenroboter: simultane Fortschritte, Gleichstand, Vorbeifahren, kein Aufholen im Horizont, Rücknahme und Transfer im UI geprüft.");
