import assert from "node:assert/strict";
import {createElement,useState} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {benchIssue,mapIssue,mapRoute,scaleMap,type GridPoint} from "../src/game/scaleMap";
import {ScaleMap} from "../src/lesson/ScaleMap";
import type {ScaleMapTask} from "../src/game/types";
import {taskControls} from "./task-controls";
import {makeLabTask} from "../src/game/lab";
import {findNode} from "../src/game/worlds";
const task:ScaleMapTask={...scaleMap(1),oldUnit:2,newUnit:1,oldGate:[3,3],newGate:[5,0],oldTree:[1,3],oldPond:[1,5],benchDistance:3,level:1,skillId:"planSkala",id:"m"};
assert.deepEqual(mapRoute(task),{tree:[1,0],pond:[1,4],bench:[1,1],length:8});
assert.ok(mapIssue(task,[1,3],[1,5]));assert.ok(benchIssue(task,[1,3],"8"));
const dist=(a:GridPoint,b:GridPoint)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]);
for(const level of [1,2,3,4,5] as const)for(let i=0;i<200;i++){
  const t=scaleMap(level),r=mapRoute(t);
  for(const [a,b] of [[t.oldTree,r.tree],[t.oldPond,r.pond]])for(const axis of [0,1]){
    assert.equal((a[axis]-t.oldGate[axis])*t.oldUnit,(b[axis]-t.newGate[axis])*t.newUnit);
  }
  for(const point of [t.oldGate,t.newGate,t.oldTree,t.oldPond,r.tree,r.pond,r.bench])
    assert.ok(point.every(v=>Number.isInteger(v)&&v>=0&&v<=6));
  assert.equal(dist(r.pond,r.bench)*t.newUnit,t.benchDistance);
  assert.equal(dist(r.pond,r.tree),dist(r.pond,r.bench)+dist(r.bench,r.tree));assert.ok(dist(r.tree,r.bench)>0);
  assert.equal((dist(t.oldGate,t.oldTree)+dist(t.oldTree,t.oldPond))*t.oldUnit,r.length);
  assert.equal(mapIssue(t,r.tree,r.pond),null);assert.equal(benchIssue(t,r.bench,String(r.length)),null);
}
let frame=0;const votes:boolean[]=[];
function Visit(){
  const [status,setStatus]=useState<"ask"|"wrong"|"right">("ask");
  const view=ScaleMap({task,status,onAnswer:(ok,hint)=>{votes.push(ok);if(!ok)assert.ok(hint);setStatus(ok?"right":"wrong");}});
  const ui=taskControls(view);
  const mark=(x:number,y:number)=>[()=>ui.enter("Spalte",String(x)),()=>ui.enter("Zeile",String(y)),()=>ui.tap("Punkt setzen")];
  const actions=[...mark(1,0),...mark(1,2),()=>ui.tap("Gartenplan prüfen"),()=>setStatus("ask"),...mark(1,4),()=>ui.tap("Gartenplan prüfen"),
    ...mark(1,1),()=>ui.enter("Weglänge in Metern","8"),()=>ui.tap("Bank und Weg prüfen")];
  if(frame<actions.length){actions[frame++]();return null;}return view;
}
renderToStaticMarkup(createElement(Visit));assert.deepEqual(votes,[false,true]);
assert.equal(makeLabTask("scaleMap").format,"scale-map");assert.ok(findNode("klasse3-gartenplan",3)?.node.skills.includes(task.skillId));
console.log("Gartenskala: beide Richtungen, verschobene Tore, Lage in Metern, Bank zwischen Baum und Teich, alternative Eingabe und Korrektur geprüft.");
