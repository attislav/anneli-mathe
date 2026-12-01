import assert from "node:assert/strict";
import {createElement,useState} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {breadNeeds,guestIssue,movePiece,quarterCount,servingStart,shareBread,shareIssue,type ServingMove} from "../src/game/shareBread";
import {Pieces,ShareBread} from "../src/lesson/ShareBread";
import type {BreadTask} from "../src/game/types";
import {taskControls} from "./task-controls";
import {makeLabTask} from "../src/game/lab";
import {findNode} from "../src/game/worlds";
const task:BreadTask={...shareBread(2),loaves:3,guests:2,newGuests:2,stored:5,skillId:"brotAnteile",level:2,id:"bread"};
for(const [portion,count] of [[[1,0,0],1],[[0,0,4],4],[[0,0,0],0]] as const){
  const shown=renderToStaticMarkup(createElement(Pieces,{portion:[...portion]}));
  assert.equal((shown.match(/<svg/g)??[]).length,count);
  assert.equal(shown.includes("Leer"),count===0);
}
const alternate={tray:[0,0,0],plates:[[1,1,0],[0,2,2]]} as ReturnType<typeof servingStart>;
assert.equal(shareIssue(task,alternate),null);assert.equal(breadNeeds(task).each,6);assert.equal(breadNeeds(task).missing,7);
assert.ok(shareIssue(task,{tray:[0,0,0],plates:[[1,0,0],[2,0,0]]})?.includes("Teller 1 mit Teller 2"));
const initial=servingStart(task);assert.equal(movePiece(initial,{type:"return",plate:0,size:0}),initial);
for(const level of [1,2,3,4,5] as const)for(let i=0;i<80;i++){
  const t=shareBread(level),weights=t.loaves*4;
  let state=servingStart(t);
  function move(action:ServingMove){
    state=movePiece(state,action);
    assert.equal(quarterCount(state.tray)+state.plates.reduce((s,p)=>s+quarterCount(p),0),weights);
  }
  while(state.tray[0])move({type:"cut",size:0});while(state.tray[1])move({type:"cut",size:1});
  while(state.tray[2])move({type:"everyone",size:2});
  assert.equal(shareIssue(t,state),null);
  const per=weights/t.guests;assert.equal(guestIssue(t,String(per),String(Math.max(0,per*t.newGuests-t.stored))),null);
}
let frame=0;const votes:boolean[]=[];
function Visit(){
  const [status,setStatus]=useState<"ask"|"wrong"|"right">("ask");
  const view=ShareBread({task,status,onAnswer:(ok,hint)=>{votes.push(ok);if(!ok)assert.ok(hint);setStatus(ok?"right":"wrong");}});
  const ui=taskControls(view);
  const actions=[()=>ui.tap("Allen je ein Stück geben"),()=>ui.tap("Ein Brot halbieren"),()=>ui.tap("Halbes Brot"),()=>ui.tap("Auf Teller 1 legen"),
    ()=>ui.tap("Von Teller 1 zurück"),()=>ui.tap("Letzten Schritt zurücknehmen"),()=>ui.tap("Teller 2 wählen"),()=>ui.tap("Auf Teller 2 legen"),()=>ui.tap("Teller vergleichen"),
    ()=>ui.enter("Viertelstücke pro neuem Gast","3"),()=>ui.enter("Zusätzlich benötigte Viertelstücke","7"),()=>ui.tap("Vorrat prüfen"),()=>setStatus("ask"),
    ()=>ui.enter("Viertelstücke pro neuem Gast","6"),()=>ui.tap("Vorrat prüfen")];
  if(frame<actions.length){actions[frame++]();return null;}return view;
}
const html=renderToStaticMarkup(createElement(Visit));assert.deepEqual(votes,[false,true]);assert.ok(html.includes("Deine Verteilung"));
assert.ok(findNode("klasse3-fladenbrot",3)?.node.skills.includes(task.skillId));assert.equal(makeLabTask("bread").format,"share-bread");
console.log("Fladenbrote: anders aussehende gleich große Teller, Teilung, Rücknahme, Erhaltung, neue Gäste und Erstkorrektur geprüft.");
