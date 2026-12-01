import assert from "node:assert/strict";
import {createElement,useState} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {calibrateScale,calibrationIssue,markValue} from "../src/game/calibrateScale";
import {makeLabTask} from "../src/game/lab";
import {findNode} from "../src/game/worlds";
import {Calibration} from "../src/lesson/Calibration";
import type {CalibrationTask} from "../src/game/types";
import {taskControls} from "./task-controls";

const sides=new Set<string>(), units=new Set<string>();
for(const level of [1,2,3,4,5] as const)for(let i=0;i<120;i++){
  const t=calibrateScale(level);
  const knownA=t.start+t.left*t.step,knownB=t.start+t.right*t.step;
  assert.ok(t.left>=0&&t.right<=t.intervals&&t.right-t.left>=2);
  assert.ok(t.start>=0&&t.start+t.step*t.intervals<=1000);
  assert.equal(new Set([t.left,t.right,t.pointer,t.missing]).size,4);
  const step=(knownB-knownA)/(t.right-t.left);
  const missing=knownA+(t.missing-t.left)*step;
  assert.equal(markValue(t,t.missing),missing);
  assert.equal(calibrationIssue(t,String(t.right-t.left),String(step),String(missing)),null);
  assert.ok(calibrationIssue(t,String(t.right-t.left+1),String(step),String(missing)));
  assert.ok(calibrationIssue(t,String(t.right-t.left),String(step*2),String(missing)));
  assert.ok(calibrationIssue(t,String(t.right-t.left),String(step),String(missing+step)));
  units.add(t.unit);sides.add(t.missing<t.left?"before":t.missing>t.right?"after":"between");
}
assert.deepEqual(units,new Set(["g","ml"]));
assert.deepEqual(sides,new Set(["before","after","between"]));
for(const unit of ["g","ml"] as const){
  const task:CalibrationTask={...calibrateScale(4),id:"test",skillId:"skalaKalibrieren",level:4,unit,start:150,step:25,
    intervals:6,left:1,right:5,missing:0,pointer:6};
  let frame=0;const grades:boolean[]=[];
  function Visit(){
    const [status,setStatus]=useState<"ask"|"wrong"|"right">("ask");
    const view=Calibration({task,status,onAnswer:(ok,hint)=>{if(!ok)assert.ok(hint);grades.push(ok);setStatus(ok?"right":"wrong");}});
    const ui=taskControls(view);
    switch(frame++){
      case 0:ui.enter("Lücken zwischen den bekannten Werten","5");break;
      case 1:ui.enter("Wert je Lücke in "+unit,"25");break;
      case 2:ui.enter("Fehlender Wert bei ? in "+unit,"150");break;
      case 3:ui.tap("Skala prüfen");break;
      case 4:setStatus("ask");break;
      case 5:ui.enter("Lücken zwischen den bekannten Werten","4");break;
      case 6:ui.tap("Skala prüfen");break;
      case 7:ui.tap("Zeiger auf Strich 6");break;
      case 8:ui.tap("Zeiger prüfen");break;
      case 9:setStatus("ask");break;
      case 10:ui.tap("Zeiger auf Strich 7");break;
      case 11:ui.tap("Zeiger prüfen");break;
      default:return view;
    }
    return null;
  }
  const html=renderToStaticMarkup(createElement(Visit));
  assert.deepEqual(grades,[false,false,true]);
  assert.ok(html.includes("7 gleichmäßig verteilte Striche")&&html.includes("Zeiger an Strich 7")&&html.includes("Strich 1: 150"));
  assert.ok(html.includes(unit==="ml"?"Gezählt wird von unten":"Gezählt wird von links"));
  const initial=renderToStaticMarkup(createElement(Calibration,{task,status:"ask",onAnswer:()=>{}}));
  assert.ok(initial.includes("Strich 1: Fragezeichen")&&!initial.includes("Zeiger an Strich 7"));
  assert.ok(initial.includes("Die Null liegt außerhalb"));
  if(unit==="ml"){
    assert.ok(!initial.includes("M37 18v208h48V18")&&initial.includes("m31 242 12-9m36 9 12-9"));
    const full=renderToStaticMarkup(createElement(Calibration,{task:{...task,start:0},status:"ask",onAnswer:()=>{}}));
    assert.ok(full.includes("M37 18v208h48V18")&&!full.includes("Die Null liegt außerhalb"));
  }
}
assert.equal(makeLabTask("calibration").format,"calibrate-scale");
assert.deepEqual(findNode("klasse3-skala",3)?.node.skills,["skalaKalibrieren"]);
console.log("Messskala: Lücken und Striche, Schrittweite, beide Ausrichtungen, verschobener Nullpunkt, Zeiger und Korrektur geprüft.");
