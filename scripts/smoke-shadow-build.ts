import assert from "node:assert/strict";
import {createElement,useState} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {buildingIssue,otherBuilding,shadowBuild,shadowGroups} from "../src/game/shadowBuild";
import {towerCells,towerTotal} from "../src/game/tower";
import {makeLabTask} from "../src/game/lab";
import {findNode} from "../src/game/worlds";
import {ShadowBuild} from "../src/lesson/ShadowBuild";
import type {ShadowTask} from "../src/game/types";
import {taskControls} from "./task-controls";
for(const limit of [2,3,4])for(const horizontal of ["south","north"] as const)for(const vertical of ["west","east"] as const){
  const sides:[typeof horizontal,typeof vertical]=[horizontal,vertical];
  const groups=shadowGroups(limit,sides);
  assert.ok(groups.length>=5);
  for(const g of groups){
    assert.ok(new Set(g.buildings.map(towerTotal)).size>=2);
    for(const h of g.buildings){
      const [a,b,c,d]=h,columns=[Math.max(a,c),Math.max(b,d)],rows=[Math.max(a,b),Math.max(c,d)];
      assert.deepEqual(g.views,[horizontal==="south"?columns:columns.reverse(),vertical==="west"?rows:rows.reverse()]);
      assert.equal(buildingIssue({limit,sides,views:g.views},h),null);
    }
  }
}
const task:ShadowTask={...shadowBuild(1),sides:["south","west"],views:[[1,1],[1,1]],id:"test",skillId:"schattenBauen",level:1};
const first=[1,0,0,1],second=otherBuilding(task,first).alternative;
assert.notEqual(towerTotal(first),towerTotal(second));
let frame=0;const votes:boolean[]=[];
function Visit(){
  const [status,setStatus]=useState<"ask"|"right">("ask");
  const view=ShadowBuild({task,status,onAnswer:ok=>{votes.push(ok);if(ok)setStatus("right");}});
  const ui=taskControls(view);
  const changes=(from:number[],to:number[])=>to.flatMap((n,i)=>Array.from({length:Math.abs(n-from[i])},()=>towerCells[i]+(n>from[i]?" einen Würfel dazu":" einen Würfel weg")));
  const actions=[...changes([0,0,0,0],first),"Ersten Bau prüfen",...changes(first,second),towerCells[first.findIndex((n,i)=>n!==second[i])],"Zweiten Bau und Beleg prüfen"];
  if(frame<actions.length){ui.tap(actions[frame++]);return null;}
  return view;
}
assert.match(renderToStaticMarkup(createElement(Visit)),/Dein zweiter Bau/);
assert.deepEqual(votes,[true]);assert.ok(buildingIssue(task,[2,0,0,1]));
assert.equal(makeLabTask("shadowBuild").format,"shadow-build");assert.ok(findNode("klasse3-schatten",3)?.node.skills.includes(task.skillId));
console.log("Zwei Schatten: alle Ansichten, mehrdeutige Bauten, neue Würfelzahl und eigener Beleg durchgespielt.");
