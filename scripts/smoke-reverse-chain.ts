import assert from "node:assert/strict";
import {createElement,useState} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {reverseChain, chainValues, chainIssue, applyRule, undoRule} from "../src/game/reverseChain";
import type {ChainTask} from "../src/game/types";
import {ReverseChain} from "../src/lesson/ReverseChain";
import {taskControls} from "./task-controls";
import {makeLabTask} from "../src/game/lab";
import {findNode} from "../src/game/worlds";

const kinds=new Set<string>();
for(const level of [1,2,3,4,5] as const)for(let i=0;i<100;i++){
  const t=reverseChain(level);
  const limit=level===1?20:level===2?40:100;
  for(const start of [t.start,t.newStart]){
    const path=chainValues(start,t.machines);
    assert.ok(path.every(n=>Number.isInteger(n)&&n>=0&&n<=limit));
    let value=path[path.length-1];
    [...t.machines].reverse().forEach((rule,back)=>{
      const index=t.machines.length-back-1;
      const inverse=rule.kind==="add"?value-rule.amount:rule.kind==="subtract"?value+rule.amount:rule.kind==="multiply"?value/rule.amount:value*rule.amount;
      assert.equal(path[index],inverse);assert.equal(applyRule(value,undoRule(rule)),inverse);
      kinds.add(rule.kind);
      if(start===t.start){
        assert.equal(chainIssue(t,back,index,true,String(inverse)),null);
        assert.ok(chainIssue(t,back,index,false,String(inverse)));
        assert.ok(chainIssue(t,back,index,true,String(inverse+1)));
      }
      value=inverse;
    });
    assert.equal(value,start);
  }
  assert.notEqual(t.start,t.newStart);
}
assert.equal(kinds.size,4);
const task:ChainTask={...reverseChain(2),id:"test",skillId:"kettenUmkehren",level:2,
  machines:[{kind:"add",amount:5},{kind:"multiply",amount:2}],start:3,newStart:4};
let frame=0;const grades:boolean[]=[];
function Visit(){
  const [status,setStatus]=useState<"ask"|"wrong"|"right">("ask");
  const view=ReverseChain({task,status,onAnswer:(ok,hint)=>{
    if(!ok)assert.ok(hint);
    grades.push(ok);setStatus(ok?"right":"wrong");
  }});
  const ui=taskControls(view);
  const actions=[
    ()=>ui.tap("Maschine 1"),()=>ui.tap("− 5"),()=>ui.enter("Zahl vor der Maschine","11"),()=>ui.tap("Rückschritt prüfen"),
    ()=>setStatus("ask"),()=>ui.tap("Maschine 2"),()=>ui.tap(": 2"),()=>ui.enter("Zahl vor der Maschine","8"),()=>ui.tap("Rückschritt prüfen"),
    ()=>ui.tap("Maschine 1"),()=>ui.tap("− 5"),()=>ui.enter("Zahl vor der Maschine","3"),()=>ui.tap("Rückschritt prüfen"),
    ()=>ui.enter("Neues Ziel","16"),()=>ui.tap("Neues Ziel prüfen"),()=>setStatus("ask"),
    ()=>ui.enter("Neues Ziel","18"),()=>ui.tap("Neues Ziel prüfen"),
  ];
  if(frame<actions.length){actions[frame++]();return null;}
  return view;
}
const html=renderToStaticMarkup(createElement(Visit));
assert.ok(html.includes("16 : 2 = 8")&&html.includes("8 − 5 = 3")&&html.includes("4 → 9 → 18"));
assert.deepEqual(grades,[false,false,true]);
const intro=renderToStaticMarkup(createElement(ReverseChain,{task,status:"ask",onAnswer:()=>{}}));
assert.ok(intro.includes("Start ?")&&!intro.includes("16 : 2 = 8"));
const resolved=renderToStaticMarkup(createElement(ReverseChain,{task,status:"reveal",onAnswer:()=>{}}));
assert.ok(resolved.includes("16 : 2 = 8")&&resolved.includes("4 → 9 → 18"));
assert.ok(findNode("baeckerei-5",2)?.node.skills.includes(task.skillId));
assert.equal(makeLabTask("reverseChain").format,"reverse-chain");
console.log("Rechenketten: Umkehrreihenfolge, vier Rechenarten, Ganzzahligkeit, Korrektur und neuer Start geprüft.");
