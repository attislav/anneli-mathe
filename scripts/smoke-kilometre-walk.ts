import assert from "node:assert/strict";
import {createElement,useState} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {kmAndM,kilometreWalk,firstWalkIssue,detourIssue,walkParts} from "../src/game/kilometreWalk";
import {KilometreWalk} from "../src/lesson/KilometreWalk";
import type {WalkTask} from "../src/game/types";
import {taskControls} from "./task-controls";
import {makeLabTask} from "../src/game/lab";
import {findNode} from "../src/game/worlds";

assert.deepEqual([0,750,1000,1505].map(kmAndM),["0 m","750 m","1 km","1 km 505 m"]);
const task:WalkTask={...kilometreWalk(2),id:"test",skillId:"wanderStrecken",level:2,
  places:["Waldtor","Brücke","Turm","Mühle"],startPost:1750,middlePost:2250,oldLast:500,detourLeg:1,detourFirst:300,measured:1250};
assert.deepEqual(walkParts(task),{first:500,direct:1000,kept:500,missing:450});
assert.ok(firstWalkIssue(task,"500","0","1000")?.includes("Länge stimmt"));
assert.equal(firstWalkIssue(task,"500","1","0"),null);
const firstClosed:WalkTask={...task,detourLeg:0,oldLast:250,measured:1050};
assert.deepEqual(walkParts(firstClosed),{first:500,direct:750,kept:250,missing:500});
assert.equal(detourIssue(firstClosed,0,"500"),null);
assert.ok(detourIssue(firstClosed,1,"500"));
const firstClosedView=renderToStaticMarkup(createElement(KilometreWalk,{task:firstClosed,status:"reveal",onAnswer:()=>{}}));
assert.ok(firstClosedView.includes("Waldtor → Mühle → Brücke → Turm")&&firstClosedView.includes("300 m + 500 m + 250 m"));
for(const level of [1,2,3,4,5] as const)for(let i=0;i<100;i++){
  const t=kilometreWalk(level),a=t.middlePost-t.startPost,total=a+t.oldLast,extra=t.measured-total;
  const kept=t.detourLeg===0?t.oldLast:a;
  assert.ok(a>0&&t.oldLast>0&&extra>0&&t.measured-kept-t.detourFirst>0);
  assert.ok(Math.floor(t.middlePost/1000)>Math.floor(t.startPost/1000));
  assert.equal(firstWalkIssue(t,String(a),String(Math.floor(total/1000)),String(total%1000)),null);
  const missing=t.measured-kept-t.detourFirst;
  assert.equal(detourIssue(t,t.detourLeg,String(missing)),null);
  assert.ok(detourIssue(t,1-t.detourLeg,String(missing)));assert.ok(detourIssue(t,t.detourLeg,String(missing+t.oldLast)));
}
let frame=0;const responses:boolean[]=[];
function Visit(){
  const [status,setStatus]=useState<"ask"|"wrong"|"right">("ask");
  const view=KilometreWalk({task,status,onAnswer:(ok,hint)=>{
    if(!ok)assert.ok(hint);
    responses.push(ok);setStatus(ok?"right":"wrong");
  }});
  const ui=taskControls(view);
  const actions=[
    ()=>ui.enter("Waldtor → Brücke in Metern","2250"),()=>ui.enter("Ganze Kilometer bis zum Ziel","1"),()=>ui.enter("Übrige Meter bis zum Ziel","0"),
    ()=>ui.tap("Ersten Weg prüfen"),()=>setStatus("ask"),()=>ui.enter("Waldtor → Brücke in Metern","500"),()=>ui.tap("Ersten Weg prüfen"),
    ()=>ui.tap("Waldtor → Brücke"),()=>ui.enter("Fehlendes Teilstück in Metern","450"),()=>ui.tap("Umleitung prüfen"),()=>setStatus("ask"),
    ()=>ui.tap("Brücke → Turm"),()=>ui.tap("Umleitung prüfen")
  ];
  if(frame<actions.length){actions[frame++]();return null;}
  return view;
}
const html=renderToStaticMarkup(createElement(Visit));
assert.deepEqual(responses,[false,false,true]);
assert.ok(html.includes("500 m + 300 m + 450 m = 1 km 250 m")&&html.includes("250 m mehr"));
const initial=renderToStaticMarkup(createElement(KilometreWalk,{task,status:"ask",onAnswer:()=>{}}));
assert.ok(initial.includes("1 km 750 m")&&initial.includes("2 km 250 m")&&!initial.includes("450 m"));
assert.deepEqual(findNode("klasse3-wanderung",3)?.node.skills,[task.skillId]);
assert.equal(makeLabTask("walk").format,"kilometre-walk");
console.log("Kilometerpfosten, Null bei übrigen Metern, unveränderter erster Abschnitt und fehlender Umweg geprüft.");
