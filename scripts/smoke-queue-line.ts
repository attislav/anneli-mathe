import assert from "node:assert/strict";
import {createElement,useState} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {chooseGap,queueLine,queueResult} from "../src/game/queueLine";
import {QueueLine} from "../src/lesson/QueueLine";
import type {QueueTask} from "../src/game/types";
import {taskControls} from "./task-controls";
import {makeLabTask} from "../src/game/lab";
import {findNode} from "../src/game/worlds";
const changes=new Set<number>();
for(const level of [1,2,3,4,5] as const)for(let k=0;k<200;k++){
  const t=queueLine(level),choices=Array.from({length:t.line.length+1},(_,i)=>i).filter(i=>chooseGap(t,i));
  assert.ok(choices.length>=2);
  for(const gap of choices){
    const r=queueResult(t,gap),pos=t.place-1;
    const joinsBefore=gap<=pos,leavesBefore=t.leaving!==null&&t.line.indexOf(t.leaving)<pos;
    assert.equal(r.place,t.place+Number(joinsBefore)-Number(leavesBefore));
    assert.equal(r.behind,r.order.length-r.place);
    assert.equal(r.order[r.place-1],r.target);
    assert.ok(t.side==="vor"?gap<=t.line.indexOf(t.pivot):gap>t.line.indexOf(t.pivot));
    changes.add(r.place-t.place);
  }
}
assert.deepEqual([...changes].sort(),[-1,0,1]);
for(const reverse of [true,false]){
 const task:QueueTask={...queueLine(3),line:["Ada","Ben","Cem","Dora"],newcomer:"Nora",pivot:"Cem",side:"vor",place:1,leaving:"Dora",frontAtBottom:reverse,id:"q",skillId:"ordnungszahlen",level:3};
 let frame=0;const votes:boolean[]=[];
 function Visit(){
  const [status,setStatus]=useState<"ask"|"right">("ask");
  const view=QueueLine({task,status,onAnswer:ok=>{votes.push(ok);if(ok)setStatus("right");}});
  const ui=taskControls(view);
  const actions=[()=>ui.tap("Ada"),()=>ui.enter("Wie viele Kinder stehen davor?","0"),()=>ui.tap("Platz prüfen"),()=>ui.enter("Lücke wählen","0"),
    ()=>ui.tap("Lücke bestätigen"),()=>ui.enter("Auf welchem Platz steht Ada jetzt?","2"),()=>ui.enter("Wie viele Kinder stehen jetzt dahinter?","2"),()=>ui.tap("Neue Reihe prüfen")];
  if(frame<actions.length){actions[frame++]();return null;}return view;
 }
 const html=renderToStaticMarkup(createElement(Visit));assert.match(html,/Deine neue Fotoreihe/);assert.deepEqual(votes,[true]);
}
assert.equal(makeLabTask("queue").format,"queue-line");
assert.ok(findNode("wald-5")?.node.skills.includes("ordnungszahlen"));
console.log("Ordnungszahlen: beide Leserichtungen, freie Lücke, Weggang vor/hinter dem Zielkind, unveränderter Platz und null Kinder davor geprüft.");
