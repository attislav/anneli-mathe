import assert from "node:assert/strict";
import {createElement,useState} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {extensionIssue,glueIssue,glueStrips,stripLayout} from "../src/game/glueStrips";
import {GlueStrips} from "../src/lesson/GlueStrips";
import {taskControls} from "./task-controls";
import type {GlueTask} from "../src/game/types";
import {makeLabTask} from "../src/game/lab";
import {findNode} from "../src/game/worlds";
const task:GlueTask={...glueStrips(2),lengths:[12,9],extension:4,nextGlue:2,maxGlue:2,id:"g",level:2,skillId:"klebestrecken"};
assert.deepEqual(stripLayout(task.lengths,[2]),{starts:[0,10],double:[10,11],end:19});
assert.equal(glueIssue(task,[2],[11,10],"19"),null);assert.ok(glueIssue(task,[2],[10],"19"));assert.ok(glueIssue(task,[2],[10,11],"21"));
assert.equal(extensionIssue(task,"6"),null);assert.ok(extensionIssue(task,"4"));
for(const level of [1,2,3,4,5] as const)for(let i=0;i<60;i++){
  const t=glueStrips(level);
  for(let first=1;first<=t.maxGlue;first++)for(let second=1;second<=t.maxGlue;second++){
    const joints=t.lengths.length===2?[first]:[first,second];
    const layout=stripLayout(t.lengths,joints);
    const layers=new Map<number,number>();let end=0;
    for(const [j,length] of t.lengths.entries()){
      const start=end-(j>0?joints[j-1]:0);
      for(let x=start;x<start+length;x++)layers.set(x,(layers.get(x)??0)+1);
      end=start+length;
    }
    const doubles=[...layers].filter(([,n])=>n===2).map(([x])=>x);
    assert.deepEqual(layout.double,doubles);assert.equal(layout.end,layers.size);
    assert.ok([...layers.values()].every(n=>n<=2));assert.equal(glueIssue(t,joints,doubles,String(layers.size)),null);
    assert.ok(t.lengths.at(-1)!-joints.at(-1)!>=t.nextGlue);
    assert.equal(extensionIssue(t,String(t.extension+t.nextGlue)),null);
  }
}
let frame=0;const votes:boolean[]=[];
function Visit(){
  const [status,setStatus]=useState<"ask"|"wrong"|"right">("ask");
  const view=GlueStrips({task,status,onAnswer:(ok,hint)=>{votes.push(ok);if(!ok)assert.ok(hint);setStatus(ok?"right":"wrong");}});
  const ui=taskControls(view);
  const actions=[()=>ui.tap("A und B: 1 cm"),()=>ui.tap("Stück von 11 bis 12 cm"),()=>ui.enter("Bandlänge","20"),
    ()=>ui.tap("A und B: 2 cm"),()=>ui.tap("Stück von 10 bis 11 cm"),()=>ui.tap("Stück von 11 bis 12 cm"),()=>ui.enter("Bandlänge","21"),
    ()=>ui.tap("Band prüfen"),()=>setStatus("ask"),()=>ui.enter("Bandlänge","19"),()=>ui.tap("Band prüfen"),()=>ui.enter("Neuer Streifen","6"),()=>ui.tap("Verlängerung prüfen")];
  if(frame<actions.length){actions[frame++]();return null;}return view;
}
const html=renderToStaticMarkup(createElement(Visit));assert.deepEqual(votes,[false,true]);
assert.ok(html.includes("12 + 9 − 2 =")&&html.includes("23 cm")&&html.includes("6 cm"));
assert.equal(makeLabTask("glueStrips").format,"glue-strips");assert.ok(findNode("werkstatt-5")?.node.skills.includes(task.skillId));
console.log("Papierband: eigene Klebestellen, 12 + 9 − 2, zwei Überlappungen, kein Dreifachpapier, Verlängerung und Korrektur geprüft.");
