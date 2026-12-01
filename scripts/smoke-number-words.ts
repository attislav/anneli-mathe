import assert from "node:assert/strict";
import {createElement,useState} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {numberWord,numberWords,wordParts,readingIssue,writingIssue} from "../src/game/numberWords";
import {NumberWords} from "../src/lesson/NumberWords";
import {taskControls} from "./task-controls";
import {makeLabTask} from "../src/game/lab";
import {findNode} from "../src/game/worlds";
import type {NumberWordTask} from "../src/game/types";

const examples:Record<number,string>={0:"null",1:"eins",11:"elf",12:"zwölf",13:"dreizehn",16:"sechzehn",17:"siebzehn",18:"achtzehn",
  20:"zwanzig",21:"einundzwanzig",23:"dreiundzwanzig",30:"dreißig",32:"zweiunddreißig",46:"sechsundvierzig",
  60:"sechzig",61:"einundsechzig",67:"siebenundsechzig",70:"siebzig",71:"einundsiebzig",99:"neunundneunzig"};
for(const [n,word] of Object.entries(examples))assert.equal(numberWord(Number(n)),word);
assert.equal(new Set(Array.from({length:100},(_,i)=>numberWord(i))).size,100);
assert.throws(()=>wordParts(100));
for(const level of [1,2,3,4,5] as const)for(let i=0;i<200;i++){
  const t=numberWords(level);assert.notEqual(t.read,t.build);assert.equal(new Set(t.cards).size,t.cards.length);
  assert.ok(wordParts(t.build).every(p=>t.cards.includes(p)));
  assert.equal(readingIssue(t,String(Math.floor(t.read/10)),String(t.read%10)),null);assert.equal(writingIssue(t.build,wordParts(t.build)),null);
}
const task:NumberWordTask={...numberWords(2),read:24,build:41,cards:["ein","eins","und","vierzig","zwanzig","vier"],level:2,id:"w",skillId:"zahlwoerter"};
assert.ok(readingIssue(task,"4","2")?.includes("vertauscht"));assert.ok(writingIssue(41,["eins","und","vierzig"])?.includes("einzelnen Einer"));
let frame=0;const votes:boolean[]=[];
function Visit(){
  const [status,setStatus]=useState<"ask"|"wrong"|"right">("ask");
  const view=NumberWords({task,status,onAnswer:(ok,hint)=>{votes.push(ok);if(!ok)assert.ok(hint);setStatus(ok?"right":"wrong");}});
  const ui=taskControls(view);
  const actions=[()=>ui.enter("Zehner","4"),()=>ui.enter("Einer","2"),()=>ui.tap("Stellen prüfen"),()=>setStatus("ask"),
    ()=>ui.enter("Zehner","2"),()=>ui.enter("Einer","4"),()=>ui.tap("Stellen prüfen"),()=>ui.tap("eins"),()=>ui.tap("Letzte Karte zurücknehmen"),
    ()=>ui.tap("ein"),()=>ui.tap("und"),()=>ui.tap("vierzig"),()=>ui.tap("Zahlwort prüfen")];
  if(frame<actions.length){actions[frame++]();return null;}return view;
}
const html=renderToStaticMarkup(createElement(Visit));assert.deepEqual(votes,[false,true]);
assert.ok(html.includes('4 Zehnerstangen und 1 einzelner Würfel'));
assert.equal(makeLabTask("numberWords").format,"number-words");assert.ok(findNode("wald-1")?.node.skills.includes(task.skillId));
console.log("Zahlwörter 0–99, Sonderformen, Zahlendreher, echte Wortkarten, Rücknahme, neue Darstellung und Pfad geprüft.");
