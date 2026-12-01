import assert from "node:assert/strict";
import {createElement,useState} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {bodiesIssue,evidence,models,possibleBodies,proofIssue,solidStamps} from "../src/game/solidStamps";
import type {StampTask,SolidId} from "../src/game/types";
import {SolidStamps} from "../src/lesson/SolidStamps";
import {taskControls} from "./task-controls";
import {makeLabTask} from "../src/game/lab";
import {findNode} from "../src/game/worlds";

const tray=Object.keys(models) as SolidId[];
for(const target of Object.keys(evidence) as (keyof typeof evidence)[]){
  const t={target,tray};
  const correct=target==="wuerfel"||target==="pyramide"?["wuerfel","pyramide"]:["zylinder","kegel"];
  assert.deepEqual(possibleBodies(t).sort(),correct.sort());
  for(let mask=0;mask<64;mask++){
    const marked=tray.filter((_,i)=>Boolean(mask&(1<<i)));
    assert.equal(!bodiesIssue(t,marked),marked.length===2&&correct.every(id=>marked.some(m=>m===id)));
  }
  assert.equal(proofIssue(t,target,[1,0]),null);
  assert.ok(proofIssue(t,target,[0,0]));assert.ok(proofIssue(t,correct.find(id=>id!==target) as SolidId,[0,1]));
}
assert.equal(proofIssue({target:"wuerfel",tray},"wuerfel",[0,2]),null);
assert.equal(proofIssue({target:"wuerfel",tray},"wuerfel",[1,2]),null);
assert.ok(proofIssue({target:"wuerfel",tray},"wuerfel",[1,1]));
assert.deepEqual(models.kugel.surfaces.map(s=>s.stamp),["none"]);
for(const level of [1,2,3,4,5] as const)for(let i=0;i<80;i++){
  const t=solidStamps(level);assert.equal(new Set(t.tray).size,t.tray.length);assert.equal(possibleBodies(t).length,2);
}
const task:StampTask={...solidStamps(1),target:"zylinder",tray:["kegel","zylinder","kugel"],level:1,skillId:"koerperAbdruck",id:"stamp"};
let frame=0;const votes:boolean[]=[];
function Visit(){
  const [status,setStatus]=useState<"ask"|"wrong"|"right">("ask");
  const view=SolidStamps({task,status,onAnswer:(ok,hint)=>{votes.push(ok);if(!ok)assert.ok(hint);setStatus(ok?"right":"wrong");}});
  const ui=taskControls(view);
  const actions=[()=>ui.tap("Kegel untersuchen"),()=>ui.tap("Boden drücken"),()=>ui.tap("Gebogene Seite drücken"),()=>ui.tap("Kegel markieren"),
    ()=>ui.tap("Meine Markierungen prüfen"),()=>setStatus("ask"),()=>ui.tap("Zylinder markieren"),()=>ui.tap("Meine Markierungen prüfen"),
    ()=>ui.tap("Zylinder untersuchen"),()=>ui.tap("Boden drücken"),()=>ui.tap("Oberseite drücken"),()=>ui.tap("Körper und Proben prüfen")];
  if(frame<actions.length){actions[frame++]();return null;}return view;
}
renderToStaticMarkup(createElement(Visit));assert.deepEqual(votes,[false,true]);
assert.ok(findNode("ozean-6")?.node.skills.includes(task.skillId));assert.equal(makeLabTask("stamps").format,"solid-stamps");
console.log("Stempel: alle Kandidaten, Kreis und Quadrat mehrdeutig, Quader und Kugel, verschiedene Flächen, freies Probieren, Korrektur und Pfad geprüft.");
