import assert from "node:assert/strict";
import {createElement,useState} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {cellIssue,cellLabel,combinedIssue,crossTable,lineOf,questionCells,type Direction} from "../src/game/crossTable";
import {CrossTable} from "../src/lesson/CrossTable";
import {taskControls} from "./task-controls";
import type {CrossTableTask} from "../src/game/types";
import {makeLabTask} from "../src/game/lab";
import {findNode} from "../src/game/worlds";

const task:CrossTableTask={...crossTable(3),values:[7,7,5,3,7,8],clubs:["Malen","Tanzen","Spielen"],holes:[0,1,4],askRow:0,askCols:[0,2],level:3,id:"t",skillId:"kreuztabellen"};
assert.equal(cellIssue(task,task.holes,0,"column","7"),null);assert.equal(cellIssue(task,task.holes,4,"row","7"),null);
for(const d of ["row","column"] as const)assert.ok(cellIssue(task,task.holes,1,d,"7"));
assert.equal(cellIssue({...task,values:[0,0,9,5,6,8]},[0,1],1,"row","0"),null);
assert.ok(combinedIssue(task,[1,2],"12"));assert.equal(combinedIssue(task,[2,0],"12"),null);
for(const level of [1,2,3,4,5] as const)for(let i=0;i<80;i++){
  const t=crossTable(level);
  function traverse(left:number[]):number{
    if(!left.length)return 1;
    let paths=0;
    for(const n of left)for(const d of ["row","column"] as Direction[]){
      const line=lineOf(n,d);
      const knownSum=line.filter(k=>!left.includes(k)).reduce((sum,k)=>sum+t.values[k],0);
      const total=line.reduce((sum,k)=>sum+t.values[k],0);
      const solvable=line.filter(k=>left.includes(k)).length===1||knownSum===total;
      assert.equal(cellIssue(t,left,n,d,String(t.values[n]))===null,solvable);
      if(solvable)paths+=traverse(left.filter(k=>k!==n));
    }
    return paths;
  }
  assert.ok(traverse(t.holes)>=(level>2?2:1));
  assert.equal(new Set(questionCells(t)).size,2);
}
let frame=0;const votes:boolean[]=[];
function Visit(){
  const [status,setStatus]=useState<"ask"|"wrong"|"right">("ask");
  const view=CrossTable({task,status,onAnswer:(ok,hint)=>{votes.push(ok);if(!ok)assert.ok(hint);setStatus(ok?"right":"wrong");}});
  const ui=taskControls(view);
  const cell=(n:number,d:"row"|"column")=>[()=>ui.tap(cellLabel(task,n)+" ergänzen"),()=>ui.tap(d==="row"?"Summe der Klassenzeile":"Summe der AG-Spalte"),()=>ui.enter("Zahl für das Feld",String(task.values[n])),()=>ui.tap("Feld eintragen")];
  const actions=[...cell(1,"row"),()=>setStatus("ask"),...cell(4,"row"),...cell(1,"column"),...cell(0,"row"),
    ...[2,0].map(n=>()=>ui.tap(cellLabel(task,n)+", "+task.values[n]+" Kinder, markieren")),()=>ui.enter("Kinder zusammen","12"),()=>ui.tap("Antwort prüfen")];
  if(frame<actions.length){actions[frame++]();return null;}return view;
}
renderToStaticMarkup(createElement(Visit));assert.deepEqual(votes,[false,true]);
assert.equal(makeLabTask("crossTable").format,"cross-table");assert.deepEqual(findNode("klasse3-kreuztabelle",3)?.node.skills,[task.skillId]);
console.log("AG-Tabelle: alle Reihenfolgen, ausreichende Zeilen/Spalten, Nullreste, eigene Felder bei gleichen Zahlen und Korrektur geprüft.");
