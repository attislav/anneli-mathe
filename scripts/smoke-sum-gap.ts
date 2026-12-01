import assert from "node:assert/strict";
import {createElement,useState} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {sumGap,allocationIssue,allot,originalAmounts,afterGift} from "../src/game/sumGap";
import {SumGap} from "../src/lesson/SumGap";
import type {SumGapTask} from "../src/game/types";
import {taskControls} from "./task-controls";
import {makeLabTask} from "../src/game/lab";
import {findNode} from "../src/game/worlds";
const outcomes=new Set<number>();
for(const level of [1,2,3,4,5] as const)for(let k=0;k<200;k++){
 const t=sumGap(level),solutions:number[][]=[];
 for(let left=0;left<=t.total;left++){const right=t.total-left;if((t.larger===0?left-right:right-left)===t.gap)solutions.push([left,right]);}
 assert.deepEqual(solutions,[originalAmounts(t)]);
 const after=afterGift(t);assert.equal(after[0]+after[1],t.total);assert.ok(Math.min(...after)>=0);
 outcomes.add(Math.sign(after[0]-after[1]));
 assert.equal(allocationIssue(t,solutions[0]),null);
 assert.ok(allocationIssue(t,[0,0]));
}
assert.equal(outcomes.size,3);
const t:SumGapTask={...sumGap(1),names:["Mina","Sami"],total:10,gap:2,larger:0,giver:0,gift:1,id:"s",skillId:"summeAbstand",level:1};
assert.deepEqual(allot(t,[6,3],1,1),[6,3]);
assert.ok(allocationIssue(t,[4,6]));
const outcomesUI:boolean[]=[];let frame=0;
function Visit(){
 const [status,setStatus]=useState<"ask"|"right">("ask");
 const view=SumGap({task:t,status,onAnswer:ok=>{outcomesUI.push(ok);if(ok)setStatus("right");}});
 const ui=taskControls(view);
 const actions=[()=>ui.tap("Beiden je 5 geben"),()=>ui.tap("Sami minus 1"),()=>ui.tap("Mina plus 1"),()=>ui.tap("Umschläge prüfen"),
 ()=>ui.tap("Gleich viele: Gleich viele"),()=>ui.enter("Neuer Unterschied","0"),()=>ui.tap("Veränderung prüfen")];
 if(frame<actions.length){actions[frame++]();return null;}return view;
}
const html=renderToStaticMarkup(createElement(Visit));assert.deepEqual(outcomesUI,[true]);assert.match(html,/Unterschied beträgt 0/);
const singular={...t,larger:1 as const,gap:4,gift:2};
const reveal=renderToStaticMarkup(createElement(SumGap,{task:singular,status:"reveal",onAnswer:()=>{}}));
assert.match(reveal,/Mina hat jetzt 1 Karte\./);assert.doesNotMatch(reveal,/\b1 Karten\b/);
function OneCard(){const [added,setAdded]=useState(false);const view=SumGap({task:t,status:"ask",onAnswer:()=>{}});if(!added){taskControls(view).tap("Mina plus 1");setAdded(true);return null;}return view;}
const live=renderToStaticMarkup(createElement(OneCard));assert.match(live,/aria-label="1 Karte"/);assert.match(live,/Mina · 1 Karte/);
assert.equal(makeLabTask("sumGap").format,"sum-gap");assert.ok(findNode("klasse3-umschlaege",3)?.node.skills.includes(t.skillId));
console.log("Umschläge: eindeutige Zahlenpaare aus Summe und Abstand, freie Verteilung, beide Geschenkrichtungen, Gleichstand und Verlauf geprüft.");
