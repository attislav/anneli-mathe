import assert from "node:assert/strict";
import {createElement,useState} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {chartScales,checkChartReading,checkRedraw,GRID_HEIGHT} from "../src/game/chartScales";
import {ChartScales} from "../src/lesson/ChartScales";
import {taskControls} from "./task-controls";
import type {ScaleChartTask} from "../src/game/types";

const situations=new Set<string>();
for(const level of [1,2,3,4,5] as const)for(let i=0;i<150;i++){
  const t=chartScales(level);
  const [a,b]=t.charts,first=a.rows[t.target].value,second=b.rows[t.target].value;
  assert.notEqual(a.step,b.step);
  const winner=first===second?"gleich":first>second?"Montag":"Dienstag";
  const height=Math.sign(first/a.step-second/b.step);
  situations.add(first===second?"tie":height===0?"same-height":height!==Math.sign(first-second)?"reversed":"other");
  if(second===0)situations.add("empty");
  assert.equal(checkChartReading(t,[String(first),String(second)],winner),null);
  assert.ok(checkChartReading(t,[String(first+1),String(second)],winner));
  assert.ok(checkChartReading(t,[String(first),String(second)],winner==="gleich"?"Dienstag":"gleich"));
  assert.deepEqual(Array.from({length:GRID_HEIGHT+1},(_,n)=>n).filter(n=>checkRedraw(t,n)),[second/a.step]);
}
assert.deepEqual(situations,new Set(["tie","same-height","reversed","other","empty"]));

const task:ScaleChartTask={...chartScales(1),id:"test",skillId:"diagrammSkalen",level:1,target:0,charts:[
  {step:1,rows:[{icon:"apfel",label:"Äpfel",value:5},{icon:"birne",label:"Birnen",value:6}]},
  {step:2,rows:[{icon:"apfel",label:"Äpfel",value:8},{icon:"birne",label:"Birnen",value:6}]}
]};
let frame=0;const grades:boolean[]=[];
function Visit(){
  const [status,setStatus]=useState<"ask"|"wrong"|"right">("ask");
  const view=ChartScales({task,status,onAnswer:(ok,hint)=>{
    if(!ok)assert.ok(hint);
    grades.push(ok);setStatus(ok?"right":"wrong");
  }});
  const ui=taskControls(view);
  switch(frame++){
    case 0:ui.enter("Äpfel am Montag","5");break;
    case 1:ui.enter("Äpfel am Dienstag","4");break;
    case 2:ui.tap("Dienstag");break;
    case 3:ui.tap("Zahlen vergleichen");break;
    case 4:setStatus("ask");break;
    case 5:ui.enter("Äpfel am Dienstag","8");break;
    case 6:ui.tap("Zahlen vergleichen");break;
    case 7:ui.tap("4 Kästchen");break;
    case 8:ui.tap("Neue Säule prüfen");break;
    case 9:setStatus("ask");break;
    case 10:ui.tap("8 Kästchen");break;
    case 11:ui.tap("Neue Säule prüfen");break;
    default:return view;
  }
  return null;
}
const html=renderToStaticMarkup(createElement(Visit));
assert.deepEqual(grades,[false,false,true]);
assert.ok(html.includes("Montag 5 Stück, Dienstag 8 Stück")&&html.includes("8 Kästchen · 1 Stück = 8 Stück."));
const intro=renderToStaticMarkup(createElement(ChartScales,{task,status:"ask",onAnswer:()=>{}}));
assert.ok(intro.includes("Äpfel: 4 Kästchen")&&intro.includes("Je Kästchen 2 Stück"));
console.log("Zwei Skalen: scheinbar höhere Säule, Gleichstand, gleiche Höhe, Null, Umzeichnen und Korrektur geprüft.");
