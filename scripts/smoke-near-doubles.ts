import assert from "node:assert/strict";
import {createElement,useState} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {bridgeIssue,doubleBridge,nearDoubles,type AddPair} from "../src/game/nearDoubles";
import {NearDoubles} from "../src/lesson/NearDoubles";
import type {NearDoubleTask} from "../src/game/types";
import {makeLabTask} from "../src/game/lab";
import {findNode} from "../src/game/worlds";
import {taskControls} from "./task-controls";
for(const level of [1,2,3,4,5] as const)for(let i=0;i<80;i++){
  const t=nearDoubles(level);
  for(const pair of [t.first,t.next])for(const base of pair){
    const count=Math.abs(pair[0]-pair[1]);
    const correction=base===Math.min(...pair)?count:-count;
    assert.equal(bridgeIssue(pair,base,correction,String(base+base),String(pair[0]+pair[1])),null);
    assert.ok(bridgeIssue(pair,base,-correction,String(base+base),String(pair[0]+pair[1])));
    assert.ok(bridgeIssue(pair,base,correction,"0",String(pair[0]+pair[1])));
  }
  assert.notEqual(t.first[0]+t.first[1],t.next[0]+t.next[1]);
}
const task:NearDoubleTask={...nearDoubles(3),first:[8,7],next:[6,4],level:3,id:"d",skillId:"fastVerdoppeln"};
for(const start of [7,8]){
  let frame=0;const votes:boolean[]=[];
  function Visit(){
    const [status,setStatus]=useState<"ask"|"wrong"|"right">("ask");
    const view=NearDoubles({task,status,onAnswer:(ok,hint)=>{votes.push(ok);if(!ok)assert.ok(hint);setStatus(ok?"right":"wrong");}});
    const ui=taskControls(view);
    const solve=(pair:AddPair,n:number,second:boolean)=>{
      const b=doubleBridge(pair,n),label=b.adjust>0?"Ein Plättchen dazu":"Ein Plättchen weg";
      return [()=>ui.enter("Verdopplungszahl",String(b.doubled)),()=>ui.enter("Summe nach dem Ausgleich",String(b.total)),
        ...Array.from({length:Math.abs(b.adjust)},()=>()=>ui.tap(label)),()=>ui.tap(second?"Neuen Weg prüfen":"Meinen Weg prüfen")];
    };
    const alt=start===7?8:7;
    const actions=[()=>ui.tap(alt+" + "+alt+" nutzen"),()=>ui.enter("Verdopplungszahl","99"),()=>ui.tap(start+" + "+start+" nutzen"),
      ...solve(task.first,start,false),...solve(task.next,start===7?6:4,true)];
    if(frame<actions.length){actions[frame++]();return null;}return view;
  }
  const html=renderToStaticMarkup(createElement(Visit));assert.deepEqual(votes,[true]);assert.ok(html.includes("Dein erster Weg"));
}
assert.equal(makeLabTask("nearDoubles").format,"near-doubles");assert.ok(findNode("start-6")?.node.skills.includes(task.skillId));
console.log("Fast verdoppeln: beide Startwege, vertauschte Summanden, Ausgleich um eins/zwei, Wegwechsel und anderer Transfer geprüft.");
