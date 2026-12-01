import assert from "node:assert/strict";
import {createElement,useState} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {builtIssue,compareIssue,relations,twiceOrMore} from "../src/game/twiceOrMore";
import {TwiceOrMore} from "../src/lesson/TwiceOrMore";
import {taskControls} from "./task-controls";
import type {TwiceTask} from "../src/game/types";
import {findNode} from "../src/game/worlds";
import {makeLabTask} from "../src/game/lab";
for(let r=1;r<=10;r++)for(let b=r;b<=20;b++){
  const t={base:5,red:r,blue:b},markers=Array.from({length:r},(_,i)=>b-i-1);
  const claims=[b-r===2,b-r===r];assert.deepEqual(relations(r,b),claims);
  assert.equal(compareIssue(t,markers,String(b-r),claims),null);
  assert.ok(compareIssue(t,markers,String(b-r),[!claims[0],claims[1]]));
  assert.ok(compareIssue(t,markers.slice(1),String(b-r),claims));
}
assert.deepEqual(relations(2,4),[true,true]);assert.deepEqual(relations(4,4),[false,false]);
for(const level of [1,2,3,4,5] as const)for(let i=0;i<100;i++){
  const t=twiceOrMore(level);assert.notEqual(t.base,t.red);assert.ok(t.base*2<=20&&t.blue<=20);
  assert.equal(builtIssue(t.base,[t.base+2,t.base*2]),null);
}
const task:TwiceTask={...twiceOrMore(1),base:4,red:2,blue:4,skillId:"vergleichMengen",level:1,id:"t"};
let frame=0;const votes:boolean[]=[];
function Visit(){
  const [status,setStatus]=useState<"ask"|"wrong"|"right">("ask");
  const view=TwiceOrMore({task,status,onAnswer:(ok,hint)=>{votes.push(ok);if(!ok)assert.ok(hint);setStatus(ok?"right":"wrong");}});
  const ui=taskControls(view);
  const actions=[()=>ui.tap("Zwei mehr: Eins dazu"),()=>ui.tap("Zwei mehr: Eins dazu"),()=>ui.tap("Doppelt so viele: Ausgangsmenge dazu"),()=>ui.tap("Schalen prüfen"),
    ()=>ui.tap("Blaues Plättchen 4"),()=>ui.tap("Blaues Plättchen 1"),()=>ui.enter("Zusätzliche Plättchen","2"),()=>ui.tap("Zwei mehr"),
    ()=>ui.tap("Sätze prüfen"),()=>setStatus("ask"),()=>ui.tap("Doppelt so viele"),()=>ui.tap("Sätze prüfen")];
  if(frame<actions.length){actions[frame++]();return null;}return view;
}
renderToStaticMarkup(createElement(Visit));assert.deepEqual(votes,[false,true]);
assert.ok(findNode("start-6")?.node.skills.includes(task.skillId));assert.equal(makeLabTask("twiceMore").format,"twice-more");
console.log("Mengenvergleich: beide, keine oder eine zutreffende Aussage, freie Bauwege und Markierungen, Zahlbereich und Pfad geprüft.");
