import {useState} from "react";
import {benchIssue,mapIssue,mapRoute,pointText,type GridPoint} from "@/game/scaleMap";
import type {ScaleMapTask} from "@/game/types";
import {Button} from "@/ui/Button";
import type {FormatProps} from "./formats";
type Spot={label:string;point:GridPoint|null};
const ticks=[0,1,2,3,4,5,6];
const xPixel=(n:number)=>24+n*36;

function GardenMap({title,unit,spots,onPlace}:{title:string;unit:number;spots:Spot[];onPlace?:(point:GridPoint)=>void}){
  const found=spots.filter((item):item is {label:string;point:GridPoint}=>item.point!==null);
  return <figure className="rounded-xl border bg-white p-2"><figcaption><strong>{title}</strong> · Ein Gitterschritt = {unit} m</figcaption>
    <svg viewBox="0 0 264 264" role="img" aria-label={title+". "+found.map(s=>s.label+": "+pointText(s.point)).join(". ")}
      className="mx-auto block w-full max-w-[19rem]" onClick={onPlace?event=>{
        const svg=event.currentTarget,matrix=svg.getScreenCTM();if(!matrix)return;
        const p=svg.createSVGPoint();p.x=event.clientX;p.y=event.clientY;
        const local=p.matrixTransform(matrix.inverse()),x=Math.round((local.x-24)/36),y=Math.round((local.y-24)/36);
        if(ticks.includes(x)&&ticks.includes(y))onPlace([x,y]);
      }:undefined}>
      {ticks.map(n=><g key={n}><path d={"M"+xPixel(n)+" 24V240 M24 "+xPixel(n)+"H240"} stroke="#b3bfca" fill="none"/>
        <text x={xPixel(n)} y="13" textAnchor="middle" fontSize="11">{n}</text><text x="9" y={xPixel(n)+4} textAnchor="middle" fontSize="11">{n}</text></g>)}
      <polyline points={spots.slice(0,3).filter(s=>s.point!==null).map(s=>s.point!.map(xPixel).join(",")).join(" ")} fill="none" stroke="#286249" strokeWidth="4"/>
      {found.map((s,i)=><g key={s.label}><circle cx={xPixel(s.point[0])} cy={xPixel(s.point[1])} r="10" fill={i===3?"#8b4c1c":"#245473"}/>
        <text x={xPixel(s.point[0])} y={xPixel(s.point[1])+4} textAnchor="middle" fontSize="12" fontWeight="bold" fill="white">{s.label[0]}</text></g>)}
    </svg>
    <p className="text-sm">{found.map(s=>s.label+" ("+s.point.join(", ")+")").join(" · ")}</p>
  </figure>;
}
export function ScaleMap({task,status,onAnswer}:FormatProps<ScaleMapTask>){
  const [tree,setTree]=useState<GridPoint|null>(null),[pond,setPond]=useState<GridPoint|null>(null),[bench,setBench]=useState<GridPoint|null>(null);
  const [target,setTarget]=useState<"Baum"|"Teich">("Baum"),[coords,setCoords]=useState(["",""]);
  const [second,setSecond]=useState(false),[length,setLength]=useState("");
  const done=status==="right"||status==="reveal",locked=status!=="ask",actual=mapRoute(task);
  function place(point:GridPoint){
    if(locked)return;
    if(second)setBench(point);else if(target==="Baum"){setTree(point);if(!pond)setTarget("Teich");}else setPond(point);
    setCoords(["",""]);
  }
  function check(){
    if(locked)return;
    const issue=second?benchIssue(task,bench,length):mapIssue(task,tree,pond);
    if(issue)onAnswer(false,issue);
    else if(second)onAnswer(true);
    else{setSecond(true);setCoords(["",""]);}
  }
  const route=(gate:GridPoint,t:GridPoint|null,p:GridPoint|null):Spot[]=>[{label:"Gartentor",point:gate},{label:"Baum",point:t},{label:"Teich",point:p}];
  return <section className="grid gap-3">
    <p>Oben bleibt oben. Spalten zählen nach rechts, Zeilen nach unten. Der Weg führt vom Gartentor über den Baum zum Teich.</p>
    <details open={!second&&!done} className="rounded-xl"><summary className="cursor-pointer">Ursprünglicher Gartenplan</summary>
      <GardenMap title="Alter Plan" unit={task.oldUnit} spots={route(task.oldGate,task.oldTree,task.oldPond)}/></details>
    {(second||done)&&<p className="rounded-xl bg-sun-light p-2">Auf dem Weg vom Teich zurück zum Baum soll nach <strong>{task.benchDistance} m</strong> eine Sitzbank stehen.</p>}
    {!second&&!done&&<fieldset disabled={locked}><legend>Welchen Ort setzt du auf den neuen Plan?</legend>{(["Baum","Teich"] as const).map(s=>
      <button key={s} type="button" aria-pressed={target===s} className={"m-1 rounded-xl border p-2 "+(target===s?"bg-grape text-white":"bg-white")}
        onClick={()=>{setTarget(s);setCoords(["",""]);}}>{s}</button>)}</fieldset>}
    <GardenMap title="Neuer Plan" unit={task.newUnit} onPlace={locked?undefined:place}
      spots={[...route(task.newGate,done?actual.tree:tree,done?actual.pond:pond),{label:"Sitzbank",point:done?actual.bench:bench}]}/>
    {!done&&<><fieldset disabled={locked} className="flex flex-wrap items-end gap-2"><legend>Tippe in den Plan oder wähle den Punkt für {second?"die Sitzbank":target==="Baum"?"den Baum":"den Teich"}.</legend>
      {["Spalte","Zeile"].map((label,i)=><label key={label} className="grid">{label}<select aria-label={label} value={coords[i]} className="min-h-11 rounded border p-1"
        onChange={e=>setCoords(coords.map((s,j)=>i===j?e.target.value:s))}><option value="">–</option>{ticks.map(n=><option key={n}>{n}</option>)}</select></label>)}
      <button type="button" disabled={coords.includes("")} className="rounded-lg border bg-white p-2" onClick={()=>place([Number(coords[0]),Number(coords[1])])}>Punkt setzen</button>
    </fieldset>
    {second&&<label>Wie lang ist der gesamte Weg vom Tor über den Baum zum Teich? <input aria-label="Weglänge in Metern" inputMode="numeric" disabled={locked}
      className="w-16 rounded border p-1" value={length} onChange={e=>setLength(e.target.value)}/> m</label>}
    <Button disabled={locked||(second?!bench||!length:!tree||!pond)} onClick={check}>{second?"Bank und Weg prüfen":"Gartenplan prüfen"}</Button></>}
    {done&&<p role="status">{task.solution}</p>}
  </section>;
}
