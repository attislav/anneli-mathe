import assert from "node:assert/strict";
import {createElement,useState} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {drawShape,type Point} from "../src/game/foldCorner";
import {cardName,familyNames,shapeFacts,shapeFamily,shapeIssue,type FamilyName} from "../src/game/shapeFamily";
import {ShapeFamily} from "../src/lesson/ShapeFamily";
import {makeLabTask} from "../src/game/lab";
import {findNode} from "../src/game/worlds";
import type {ShapeFamilyTask} from "../src/game/types";
import {taskControls} from "./task-controls";

const originals:Point[][]=[
  [[0,0],[4,0],[4,4],[0,4]],[[0,0],[6,0],[6,3],[0,3]],
  [[0,0],[4,3],[0,6],[-4,3]],[[0,0],[4,0],[4,7],[0,7]]
];
const families:FamilyName[]=["square","rectangle","other","rectangle"];
for(const tilt of [true,false])for(const flip of [true,false])for(const scale of [1,2]){
  originals.forEach((shape,i)=>{
    const points=drawShape(shape,tilt,scale,flip);
    assert.equal(shapeFacts(points).family,families[i]);
    for(const choice of Object.keys(familyNames) as FamilyName[])assert.equal(shapeIssue(points,choice)===null,choice===families[i]);
  });
}
assert.deepEqual(shapeFacts(originals[2]),{equal:true,right:0,family:"other"});
for(const level of [1,2,3,4,5] as const)for(let i=0;i<60;i++){
  const t=shapeFamily(level);
  assert.equal(new Set(t.figures.map(s=>shapeFacts(s).family)).size,3);
  assert.equal(t.figures.length,level<3?3:4);
}
for(const counterexample of [1,3]){
  const task:ShapeFamilyTask={...shapeFamily(3),figures:originals,id:"f",level:3,skillId:"viereckFamilien"};
  let frame=0;const votes:boolean[]=[];
  function Visit(){
    const [status,setStatus]=useState<"ask"|"wrong"|"right">("ask");
    const view=ShapeFamily({task,status,onAnswer:(ok,hint)=>{votes.push(ok);if(!ok)assert.ok(hint);setStatus(ok?"right":"wrong");}});
    const ui=taskControls(view);
    const actions=[...families.map((name,i)=>()=>ui.tap(cardName(i)+": "+familyNames[i===0?"rectangle":name])),
      ()=>ui.tap("Familien prüfen"),()=>setStatus("ask"),()=>ui.tap("A: Quadrat und Rechteck"),()=>ui.tap("Familien prüfen"),
      ()=>ui.tap("Karte "+cardName(counterexample)+" wählen"),()=>ui.tap("Vier gleich lange Seiten allein reichen immer."),()=>ui.tap("Gegenbeispiel prüfen"),
      ()=>setStatus("ask"),()=>ui.tap("Vier rechte Winkel, aber unterschiedlich lange Seiten."),()=>ui.tap("Gegenbeispiel prüfen")];
    if(frame<actions.length){actions[frame++]();return null;}return view;
  }
  assert.ok(renderToStaticMarkup(createElement(Visit)).includes("Deine Karte "+cardName(counterexample)));
  assert.deepEqual(votes,[false,false,true]);
}
assert.ok(findNode("ozean-1")?.node.skills.includes("viereckFamilien"));
assert.equal(makeLabTask("shapeFamily").format,"shape-family");
console.log("Gedrehte Vierecke, Quadrat als Rechteck, Raute, freie Gegenbeispiele und Begründung geprüft.");
