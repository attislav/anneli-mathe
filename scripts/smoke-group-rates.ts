import assert from "node:assert/strict";
import {createElement,useState} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {groupRates,rateIssue,cheaper,rateTotal} from "../src/game/groupRates";
import {GroupRates} from "../src/lesson/GroupRates";
import {taskControls} from "./task-controls";
import {makeLabTask} from "../src/game/lab";
import {findNode} from "../src/game/worlds";
import type {GroupRateTask} from "../src/game/types";

const task:GroupRateTask={...groupRates(1),rates:[{name:"Sonne",once:0,each:4},{name:"Mond",once:12,each:2}],
  initial:5,changed:6,level:1,skillId:"gruppenTarife",id:"rates"};
for(const [count,answer] of [[5,0],[6,2],[7,1]]){
  const values=task.rates.map(r=>String(r.once+count*r.each));
  assert.equal(rateIssue({...task,initial:count},false,values,answer),null);
  assert.ok(rateIssue({...task,initial:count},false,values,(answer+1)%3));
}
assert.ok(rateIssue(task,false,["20","70"],0)?.includes("nur einmal"));
for(const level of [1,2,3,4,5] as const)for(let i=0;i<100;i++){
  const t=groupRates(level);
  assert.notEqual(t.initial,t.changed);
  for(const n of [t.initial,t.changed]){
    assert.ok(n>0&&n<=15);
    const values=t.rates.map(r=>Array.from({length:n},()=>r.each).reduce((a,b)=>a+b,r.once));
    assert.deepEqual(t.rates.map(r=>rateTotal(r,n)),values);
    const result=values[0]<values[1]?0:values[0]>values[1]?1:2;
    assert.equal(cheaper(values),result);assert.equal(rateIssue(t,n===t.changed,values.map(String),result),null);
  }
}
let frame=0;const votes:boolean[]=[];
function Visit(){
  const [status,setStatus]=useState<"ask"|"wrong"|"right">("ask");
  const view=GroupRates({task,status,onAnswer:(ok,hint)=>{votes.push(ok);if(!ok)assert.ok(hint);setStatus(ok?"right":"wrong");}});
  const ui=taskControls(view);
  const actions=[()=>ui.enter("Sonne insgesamt in Euro","20"),()=>ui.enter("Mond insgesamt in Euro","22"),()=>ui.tap("Sonne ist günstiger"),()=>ui.tap("Erste Buchung prüfen"),
    ()=>ui.enter("Sonne insgesamt in Euro","24"),()=>ui.enter("Mond insgesamt in Euro","22"),()=>ui.tap("Beide kosten gleich viel"),()=>ui.tap("Neue Buchung prüfen"),
    ()=>setStatus("ask"),()=>ui.enter("Mond insgesamt in Euro","24"),()=>ui.tap("Neue Buchung prüfen")];
  if(frame<actions.length){actions[frame++]();return null;}return view;
}
const html=renderToStaticMarkup(createElement(Visit));
assert.deepEqual(votes,[false,true]);assert.ok(html.includes("6 × 2 € + 12 € = 24 €"));
assert.equal(makeLabTask("groupRates").format,"group-rates");
assert.deepEqual(findNode("klasse3-gruppenkurs",3)?.node.skills,[task.skillId]);
console.log("Gruppentarife: Grundpreis einmal, höhere und niedrigere Teilnehmerzahl, beide Sieger, Gleichstand, Korrektur und Pfad geprüft.");
