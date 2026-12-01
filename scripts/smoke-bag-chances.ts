import assert from "node:assert/strict";
import {createElement,useState} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {bagChances,changedBags,chanceIssue,chanceWinner,copyIssue} from "../src/game/bagChances";
import {BagChances} from "../src/lesson/BagChances";
import type {BagChanceTask} from "../src/game/types";
import {makeLabTask} from "../src/game/lab";
import {findNode} from "../src/game/worlds";
import {taskControls} from "./task-controls";
const task:BagChanceTask={...bagChances(2),bags:[{total:3,stars:2},{total:6,stars:3}],changedBag:1,delta:1,id:"b",level:2,skillId:"chancenVergleichen"};
assert.equal(chanceWinner(task.bags),0);assert.equal(chanceWinner(changedBags(task)),2);
assert.ok(copyIssue(task.bags,[1,1]));assert.equal(copyIssue(task.bags,[2,1]),null);assert.equal(copyIssue(task.bags,[4,2]),null);
for(const [a,b] of [[2,4],[4,6],[3,8],[6,8]]){
  for(let x=0;x<=a;x++)for(let y=0;y<=b;y++){
    const bags=[{total:a,stars:x},{total:b,stars:y}];
    const expected=x/a===y/b?2:x/a>y/b?0:1;
    assert.equal(chanceWinner(bags),expected);
    for(let n=1;n<=24;n++)if(n%a===0&&n%b===0){
      const copies=[n/a,n/b],s=[copies[0]*x,copies[1]*y].map(String);
      assert.equal(chanceIssue(bags,copies,s,expected),null);assert.ok(chanceIssue(bags,copies,s,(expected+1)%3));
    }
  }
}
for(const level of [1,2,3,4,5] as const)for(let i=0;i<80;i++){
  const t=bagChances(level),adjusted=changedBags(t);
  assert.notEqual(t.bags[0].total,t.bags[1].total);assert.ok(adjusted.every(b=>b.stars>=0&&b.stars<=b.total));
  assert.equal(t.bags[t.changedBag].total,adjusted[t.changedBag].total);
}
let frame=0;const votes:boolean[]=[];
function Visit(){
  const [status,setStatus]=useState<"ask"|"wrong"|"right">("ask");
  const view=BagChances({task,status,onAnswer:(ok,hint)=>{votes.push(ok);if(!ok)assert.ok(hint);setStatus(ok?"right":"wrong");}});
  const ui=taskControls(view);
  const actions=[()=>ui.enter("Sterne auf Seite A","2"),()=>ui.enter("Sterne auf Seite B","3"),()=>ui.tap("Beutel B"),()=>ui.tap("Vergleich prüfen"),()=>setStatus("ask"),
    ()=>ui.tap("Beutel A: Bild dazu"),()=>ui.enter("Sterne auf Seite A","4"),()=>ui.enter("Sterne auf Seite B","3"),()=>ui.tap("Beutel A"),()=>ui.tap("Vergleich prüfen"),
    ()=>ui.enter("Sterne auf Seite A","4"),()=>ui.enter("Sterne auf Seite B","4"),()=>ui.tap("Beide Chancen sind gleich"),()=>ui.tap("Tausch prüfen")];
  if(frame<actions.length){actions[frame++]();return null;}return view;
}
const html=renderToStaticMarkup(createElement(Visit));assert.deepEqual(votes,[false,true]);assert.ok(html.includes("4 und 4 Sterne"));
assert.equal(makeLabTask("bagChances").format,"bag-chances");assert.ok(findNode("klasse3-beutel",3)?.node.skills.includes(task.skillId));
console.log("Beutelchancen: sämtliche Sternanteile, alternative Kopienzahlen, irreführende Rohzahlen, Tausch, Gleichstand und Korrektur geprüft.");
