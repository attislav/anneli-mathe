import assert from "node:assert/strict";
import {createElement,isValidElement,type ReactNode} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {pathStart} from "../src/game/pathStart";
import {emptyState,isNodeOpen,tierOpen,type SaveState} from "../src/game/state";
import {findNode,WORLDS,GRADE_THREE_WORLD,type PathNode} from "../src/game/worlds";
import {PathScreen} from "../src/screens/PathScreen";
import {BottomNav} from "../src/ui/chrome";
import {taskControls} from "./task-controls";
const save:SaveState={...emptyState(),profile:{name:"Mina",pet:"funkel",petName:"Pip"}};
const win={stars:[1,0,0] as [number,number,number],plays:1};
function card(s:SaveState){
 return renderToStaticMarkup(createElement(function Entry(){
  return PathScreen({save:s,onPersonal:()=>{}}).props.children.filter((c:ReactNode)=>isValidElement(c)&&c.type==="section");
 }));
}
assert.match(card(save),/Lernpfad starten/);
assert.match(card(save),/Hallo, Mina!/);
assert.match(card(save),/start-1&amp;t=0/);
const progress={...save,nodes:{"start-1":win}};
assert.match(card(progress),/Weiterlernen/);assert.match(card(progress),/start-2&amp;t=0/);
assert.doesNotMatch(card(save),/Schulauftrag/);
assert.match(card({...save,schoolTopics:["bus","cubes"]}),/schulauftrag\/?\?start=1/);
const chest={...save,nodes:{...progress.nodes,"start-2":win}};
let didClick=false;
function OpenChest(){
 const tree=PathScreen({save:chest,onPersonal:()=>{}});
 if(!didClick){didClick=true;taskControls(tree).tap("Zur Schatzkiste");return null;}
 const sheet=tree.props.children.find((c:ReactNode)=>isValidElement<{node?:PathNode}>(c)&&c.props.node?.kind==="chest");
 assert.equal(sheet.props.node.id,"start-3");return sheet;
}
assert.match(renderToStaticMarkup(createElement(OpenChest)),/Truhe öffnen/);
const grade2Gate={...save,nodes:Object.fromEntries(WORLDS[0].nodes.filter(n=>!["boss","chest"].includes(n.kind)).map(n=>[n.id,win])),chests:WORLDS[0].nodes.filter(n=>n.kind==="chest").map(n=>n.id),bosses:["start-boss"]};
const gate=pathStart(grade2Gate);
assert.equal(gate.label,"Sterne sammeln");assert.match(gate.description,/Sterne/);
const target=new URL(gate.href!,"https://beispiel.de").searchParams;
const repeat=findNode(target.get("n")!,2)!;
assert.ok(isNodeOpen(grade2Gate,repeat.world,repeat.index)&&tierOpen(grade2Gate,repeat.node.id,0));
const end={...save,grade:3 as const,nodes:Object.fromEntries(GRADE_THREE_WORLD.nodes.map(n=>[n.id,win]))};
assert.match(card(end),/abgeschlossen/);
assert.doesNotMatch(card(save)+card(end),/href="\/labor\/thema\/?"/);
assert.equal(card(end).split("3 Aufgaben für mich").length-1,1);
let personalStarts=0;
renderToStaticMarkup(createElement(function FinishedPath(){
  taskControls(PathScreen({save:end,onPersonal:()=>{personalStarts++;}})).tap("3 Aufgaben für mich");
  return null;
}));
assert.equal(personalStarts,1);
const nav=renderToStaticMarkup(createElement(BottomNav));
assert.match(nav,/href="\/uebungen\/?"/);
for(const state of [save,end]) assert.match(card(state),/href="\/uebungen\/?"[\s\S]*?Alle Übungen/);
assert.doesNotMatch(nav,/href="\/labor\/?"/);
console.log("Startkarte: beide Klassen, Fortschritt, echter Truhendialog, Sternenschwelle, Abschluss und aktiver Schulauftrag geprüft.");
