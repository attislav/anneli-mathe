import assert from "node:assert/strict";
import {createElement,useState} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {packCounts,reasonLabels,remainingPieces,restPacking,slipIssue,slipReason} from "../src/game/restPacking";
import {RestPacking} from "../src/lesson/RestPacking";
import type {RestPackTask} from "../src/game/types";
import {taskControls} from "./task-controls";
import {makeLabTask} from "../src/game/lab";
import {findNode} from "../src/game/worlds";
const task:RestPackTask={...restPacking(3),total:75,size:6,nextTotal:110,slipFull:17,slipRest:8,id:"r",skillId:"restPruefen",level:3};
assert.equal(remainingPieces(task,[5,5,2]),3);assert.equal(remainingPieces(task,[10,2]),3);
assert.equal(slipReason(task),"rest");assert.ok(slipIssue(task,"rest","17","8")?.includes("Gesamtzahl stimmt"));
assert.equal(slipIssue(task,"rest","18","2"),null);assert.ok(slipIssue(task,"sum","18","2"));
assert.deepEqual(packCounts(0,6),{full:0,rest:0});assert.deepEqual(packCounts(5,6),{full:0,rest:5});assert.deepEqual(packCounts(30,6),{full:5,rest:0});
for(const level of [1,2,3,4,5] as const)for(let i=0;i<200;i++){
  const t=restPacking(level);assert.notEqual(t.total,t.nextTotal);
  let loose=t.nextTotal,full=0;while(loose>=t.size){loose-=t.size;full++;}
  const reason=t.slipFull*t.size+t.slipRest!==t.nextTotal?"sum":t.slipRest>=t.size?"rest":"ok";
  assert.equal(slipReason(t),reason);assert.equal(slipIssue(t,reason,String(full),String(loose)),null);
}
let frame=0;const votes:boolean[]=[];
function Visit(){
  const [status,setStatus]=useState<"ask"|"wrong"|"right">("ask");
  const view=RestPacking({task,status,onAnswer:(ok,hint)=>{votes.push(ok);if(!ok)assert.ok(hint);setStatus(ok?"right":"wrong");}});
  const ui=taskControls(view);
  const actions=[()=>ui.tap("5 Tüten füllen"),()=>ui.tap("Letzten Packschritt zurücknehmen"),()=>ui.tap("10 Tüten füllen"),()=>ui.tap("Erste Lieferung fertig"),
    ()=>setStatus("ask"),()=>ui.tap("2 Tüten füllen"),()=>ui.tap("Erste Lieferung fertig"),()=>ui.tap(reasonLabels.rest),
    ()=>ui.enter("Richtige Anzahl voller Tüten","18"),()=>ui.enter("Richtiger Rest","2"),()=>ui.tap("Lieferschein prüfen")];
  if(frame<actions.length){actions[frame++]();return null;}return view;
}
const html=renderToStaticMarkup(createElement(Visit));assert.deepEqual(votes,[false,true]);assert.ok(html.includes("10 + 2 = 12"));
assert.equal(makeLabTask("restPacking").format,"rest-packing");assert.ok(findNode("klasse3-rest",3)?.node.skills.includes(task.skillId));
console.log("Freie Teilquotienten, Rest Null, weniger als eine Gruppe, falsche Summe oder zu großer Rest, Korrektur und Pfad geprüft.");
