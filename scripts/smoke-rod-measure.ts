import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { makeLabTask } from "../src/game/lab";
import { inspectRow, misplacedRow, properRow, rodMeasure } from "../src/game/rodMeasure";
import { findNode } from "../src/game/worlds";
import { RodMeasure } from "../src/lesson/RodMeasure";

for(const level of [1,2,3,4,5] as const)for(let i=0;i<200;i++){
  const t=rodMeasure(level);
  assert.ok(t.length/t.short > t.length/t.long);
  for(const size of [t.short,t.long]) {
    const row=properRow(t.start,t.length,size);
    assert.equal(row.length*size,t.length);
    assert.equal(inspectRow(t.start,t.length,size,row),"ok");
    assert.equal(inspectRow(t.start,t.length,size,[...row].reverse()),"ok");
  }
  const width=t[t.repairUnit],damaged=misplacedRow(t);
  assert.ok(damaged.every(n=>n>=0 && n+width<=t.start+t.length+2));
  assert.equal(new Set(damaged).size,damaged.length);
  assert.equal(inspectRow(t.start,t.length,width,damaged),t.error);
  const uncovered=Array.from({length:t.length},(_,i)=>damaged.filter(n=>n<=t.start+i&&n+width>t.start+i).length);
  assert.ok(uncovered.some(count=>count!==1));
}
// Every subset on a small board, independently compared with the intervals it covers.
for(const width of [2,3]) {
  const start=1,length=6,max=start+length+2-width;
  for(let mask=0;mask<2**(max+1);mask++) {
    const row=Array.from({length:max+1},(_,i)=>i).filter(i=>mask & 2**i);
    const exact=Array.from({length:max+width},(_,i)=>row.filter(n=>i>=n&&i<n+width).length)
      .every((count,i)=>count===(i>=start && i<start+length ? 1:0));
    assert.equal(inspectRow(start,length,width,row.reverse())==="ok",exact);
  }
}
assert.equal(makeLabTask("rodMeasure").skillId,"messstaebe");
assert.ok(findNode("werkstatt-12",2)?.node.skills.includes("messstaebe"));
const task={...rodMeasure(3),id:"st",skillId:"messstaebe",level:3 as const};
const render=(status:"ask"|"reveal")=>renderToStaticMarkup(createElement(RodMeasure,{task,status,onAnswer(){}}));
assert.match(render("ask"),/Womit möchtest du zuerst messen/);
assert.match(render("reveal"),/So hat Kim gemessen/);
assert.match(render("reveal"),/So liegen die Messstäbe richtig/);
console.log("Messstäbe: beide Einheiten, alle Anlegepositionen auf dem Prüfbrett, drei unterscheidbare Messfehler, Labor und Klasse-2-Pfad geprüft.");
