import {useState} from "react";
import {buildingIssue,otherBuilding} from "@/game/shadowBuild";
import {directions,towerCells,towerTotal} from "@/game/tower";
import type {ShadowTask} from "@/game/types";
import {Button} from "@/ui/Button";
import type {FormatProps} from "./formats";

function Heights({heights}:{heights:number[]}){
  return <div className="grid grid-cols-2 gap-1">{heights.map((height,i)=><span key={i} className="rounded border bg-white p-2">{towerCells[i]} · {height} Würfel</span>)}</div>;
}
export function ShadowBuild({task,status,onAnswer}:FormatProps<ShadowTask>){
  const [heights,setHeights]=useState([0,0,0,0]),[first,setFirst]=useState<number[]|undefined>();
  const [cell,setCell]=useState<number|null>(null);
  const {original,alternative}=otherBuilding(task,first),target=towerTotal(alternative);
  const locked=status!=="ask",done=status==="right"||status==="reveal";
  function check(){
    const issue=buildingIssue(task,heights,first?target:undefined);
    if(issue)onAnswer(false,issue);
    else if(!first){setFirst([...heights]);}
    else if(cell===null||first[cell]===heights[cell])onAnswer(false,"Vergleiche die Höhen auf demselben Feld in beiden Plänen. Wo hat sich der Stapel verändert?");
    else onAnswer(true);
  }
  const second=first&&buildingIssue(task,heights,target)===null?heights:alternative;
  if(done)return <section className="grid gap-2"><strong>{first?"Dein erster Bau":"Beispiel für einen ersten Bau"} · {towerTotal(original)} Würfel</strong><Heights heights={original}/>
    <strong>{status==="right"?"Dein zweiter Bau":"Ein möglicher zweiter Bau"} · {towerTotal(second)} Würfel</strong><Heights heights={second}/>
    <p>Die Schatten sind gleich. Hier unterscheiden sich die Stapel: {towerCells.filter((_,i)=>original[i]!==second[i]).join(", ")}.</p></section>;
  return <section className="grid gap-3"><div className="grid grid-cols-2 gap-2">{task.sides.map((side,index)=><div key={side} className="rounded-xl bg-sky-light p-2">
    <strong>Blick {directions[side].text}</strong><div className="mt-2 flex items-end justify-around">
      {task.views[index].map((height,j)=><div key={j} className="text-center"><div className="mx-auto flex w-6 flex-col">{Array.from({length:height},(_,k)=><span key={k} aria-hidden="true" className="h-6 border border-white bg-slate-700"/>)}</div>
        <span className="block text-xs">{directions[side].halves[j]}<br/>{height} hoch</span></div>)}</div></div>)}</div>
    {first?<><strong>Dein erster Bau · {towerTotal(first)} Würfel</strong><Heights heights={first}/><p>Verändere deinen Bau. Nutze jetzt genau <b>{target} Würfel</b>. Beide Schatten sollen gleich bleiben.</p></>:<p>Baue auf den vier Feldern einen Höhenplan, der zu beiden Schatten passt. Auf jedes Feld passen bis zu {task.limit} Würfel.</p>}
    <div className="grid grid-cols-2 gap-2">{heights.map((height,i)=><div key={i} className="rounded-xl border p-2 text-center"><strong>{towerCells[i]} · {height} hoch</strong>
      <div className="flex justify-center gap-1">{[-1,1].map(delta=><button type="button" key={delta} aria-label={towerCells[i]+(delta<0?" einen Würfel weg":" einen Würfel dazu")}
        className="min-h-11 min-w-11 rounded border" disabled={locked||height+delta<0||height+delta>task.limit}
        onClick={()=>{setHeights(heights.map((n,j)=>j===i?n+delta:n));setCell(null);}}>{delta<0?"−":"+"}</button>)}</div></div>)}</div>
    {first&&<fieldset disabled={locked}><legend>An welchem Feld kannst du deine Bauten unterscheiden?</legend>
      {towerCells.map((label,i)=><button type="button" key={label} aria-pressed={cell===i} onClick={()=>setCell(i)} className={"m-1 rounded border p-2 "+(cell===i?"bg-grape text-white":"bg-white")}>{label}</button>)}</fieldset>}
    <Button disabled={locked||!!first&&cell===null} onClick={check}>{first?"Zweiten Bau und Beleg prüfen":"Ersten Bau prüfen"}</Button></section>;
}
