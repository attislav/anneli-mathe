import assert from "node:assert/strict";
import {createElement,useState} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {approachIssue,middlePoints,mirrorIssue,numberMiddle} from "../src/game/numberMiddle";
import {NumberMiddle} from "../src/lesson/NumberMiddle";
import type {MiddleTask} from "../src/game/types";
import {taskControls} from "./task-controls";
import {findNode} from "../src/game/worlds";
import {makeLabTask} from "../src/game/lab";
for(let a=0;a<90;a++)for(let gap=2;gap<=10;gap++){
  const b=a+gap,near=Array.from({length:gap+1},(_,i)=>a+i).filter(n=>Math.abs((n-a)-(b-n))<=1);
  assert.deepEqual(middlePoints(a,b),near);
  for(const knownLeft of [true,false]){
    const t={left:a,right:b,nextLeft:a,nextRight:b,knownLeft};
    const moved=Math.floor(gap/2),kind=gap%2===0?"one":"between";
    assert.equal(approachIssue(t,Array(moved).fill(1),kind),null);
    assert.ok(approachIssue(t,[moved+1],kind));assert.ok(approachIssue(t,[moved],kind==="one"?"between":"one"));
    assert.equal(mirrorIssue(t,String(knownLeft?b:a)),null);
  }
}
for(const level of [1,2,3,4,5] as const)for(let i=0;i<60;i++){
  const t=numberMiddle(level),limit=level<=2?20:100;
  assert.ok(t.left>=0&&t.right<=limit&&t.nextLeft>=0&&t.nextRight<=limit);
  assert.notEqual(t.right-t.left,t.nextRight-t.nextLeft);
  if(level===1)assert.equal((t.nextRight-t.nextLeft)%2,0);
}
const task:MiddleTask={...numberMiddle(2),left:4,right:11,nextLeft:3,nextRight:9,knownLeft:false,level:2,id:"m",skillId:"zahlenMitte"};
let frame=0;const votes:boolean[]=[];
function Visit(){
  const [status,setStatus]=useState<"ask"|"wrong"|"right">("ask");
  const view=NumberMiddle({task,status,onAnswer:(ok,hint)=>{votes.push(ok);if(!ok)assert.ok(hint);setStatus(ok?"right":"wrong");}});
  const ui=taskControls(view);
  const actions=[()=>ui.tap("Beide 2 Schritte"),()=>ui.tap("Schritt zurück"),()=>ui.tap("Beide 1 Schritt"),()=>ui.tap("Beide 2 Schritte"),
    ()=>ui.tap("Genau auf einem Zahlenstrich"),()=>ui.tap("Mitte prüfen"),()=>setStatus("ask"),()=>ui.tap("Genau zwischen zwei Zahlenstrichen"),()=>ui.tap("Mitte prüfen"),
    ()=>ui.enter("Anderes Tor","3"),()=>ui.tap("Fehlendes Tor prüfen")];
  if(frame<actions.length){actions[frame++]();return null;}return view;
}
renderToStaticMarkup(createElement(Visit));assert.deepEqual(votes,[false,true]);
assert.ok(findNode("wald-2")?.node.skills.includes(task.skillId));assert.equal(makeLabTask("middle").format,"number-middle");
console.log("Mitte zwischen Zahlen: gerade und ungerade Abstände, alternative Sprünge, beide gesuchten Tore, Grenzen und Interaktion geprüft.");
