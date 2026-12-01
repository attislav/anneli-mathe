import {useState} from "react";
import {breadNeeds,guestIssue,movePiece,pieceNames,servingStart,shareIssue,type Portion,type ServingMove} from "@/game/shareBread";
import type {BreadTask} from "@/game/types";
import {Button} from "@/ui/Button";
import type {FormatProps} from "./formats";
const sizes=[0,1,2] as const;
export function Pieces({portion}:{portion:Portion}){
  if(portion.every(count=>count===0))return <p>Leer</p>;
  const description="Ganze Brote: "+portion[0]+", Hälften: "+portion[1]+", Viertel: "+portion[2];
  return <div role="img" aria-label={description} className="flex flex-wrap gap-1">
    {sizes.flatMap(size=>Array.from({length:portion[size]},(_,piece)=>
      <svg key={size+"-"+piece} aria-hidden="true" width="25" height="25" viewBox="0 0 24 24">
        {size===0?<circle cx="12" cy="12" r="10" fill="#e9a43c" stroke="#674622"/>:
          <path d={size===1?"M2 12a10 10 0 0 1 20 0Z":"M12 12V2a10 10 0 0 1 10 10Z"} fill="#e9a43c" stroke="#674622"/>}
      </svg>))}
  </div>;
}
export function ShareBread({task,status,onAnswer}:FormatProps<BreadTask>){
  const [history,setHistory]=useState(()=>[servingStart(task)]),[plate,setPlate]=useState(0),[size,setSize]=useState<0|1|2>(0);
  const [second,setSecond]=useState(false),[each,setEach]=useState(""),[missing,setMissing]=useState("");
  const done=status==="right"||status==="reveal",locked=status!=="ask",state=history.at(-1)!;
  const needs=breadNeeds(task),correct=second||!shareIssue(task,state);
  const plates=done&&!correct?Array.from({length:task.guests},()=>[0,0,needs.each] as Portion):state.plates;
  function move(action:ServingMove){
    if(locked)return;
    const updated=movePiece(state,action);
    if(updated!==state)setHistory([...history,updated]);
  }
  function check(){
    if(locked)return;
    const issue=second?guestIssue(task,each,missing):shareIssue(task,state);
    if(issue)onAnswer(false,issue);
    else if(second)onAnswer(true);
    else setSecond(true);
  }
  return <section className="grid gap-3">
    <p>{task.loaves===1?"Ein Fladenbrot":task.loaves+" gleich große Fladenbrote"} für {task.guests} Kinder. Alle sollen gleich viel bekommen. Die Stücke auf den Tellern dürfen verschieden aussehen.</p>
    {!second&&!done&&<><div className="rounded-xl bg-sun-light p-2"><strong>Vorrat</strong><Pieces portion={state.tray}/>
      <div className="flex flex-wrap gap-1">{([0,1] as const).map(s=><button type="button" key={s} disabled={locked||!state.tray[s]}
        className="min-h-11 rounded border bg-white p-2" onClick={()=>move({type:"cut",size:s})}>{s===0?"Ein Brot halbieren":"Eine Hälfte halbieren"}</button>)}</div></div>
      <fieldset disabled={locked}><legend>Welches Stück bewegst du?</legend>{sizes.map(s=><button type="button" key={s} aria-pressed={size===s}
        className={"m-1 rounded-xl border p-2 "+(size===s?"bg-grape text-white":"bg-white")} onClick={()=>setSize(s)}>{pieceNames[s]}</button>)}</fieldset></>}
    <div className="grid grid-cols-2 gap-2">{plates.map((p,i)=><div className="rounded-xl border bg-white p-2" key={i}><strong>Teller {i+1}</strong><Pieces portion={p}/>
      {!second&&!done&&<button type="button" disabled={locked} aria-pressed={plate===i} className={"rounded border p-2 "+(plate===i?"bg-grape-light":"bg-white")}
        onClick={()=>setPlate(i)}>Teller {i+1} wählen</button>}</div>)}</div>
    {!second&&!done?<div className="flex flex-wrap gap-2">
      <button type="button" disabled={locked||state.tray[size]===0} className="rounded-xl border bg-white p-2" onClick={()=>move({type:"serve",size,plate})}>Auf Teller {plate+1} legen</button>
      <button type="button" disabled={locked||!state.plates[plate][size]} className="rounded-xl border bg-white p-2" onClick={()=>move({type:"return",size,plate})}>Von Teller {plate+1} zurück</button>
      <button type="button" disabled={locked||state.tray[size]<task.guests} className="rounded-xl border bg-white p-2" onClick={()=>move({type:"everyone",size})}>Allen je ein Stück geben</button>
      <button type="button" disabled={locked||history.length===1} className="rounded-xl border bg-white p-2" onClick={()=>setHistory(history.slice(0,-1))}>Letzten Schritt zurücknehmen</button>
    </div>:<><p>{done&&!correct?"Eine Beispielverteilung":"Deine Verteilung"} · Jeder Teller hat dieselbe Menge.</p>
      <p className="rounded-xl bg-sky-light p-2">Es kommen {task.newGuests} weitere Gäste. Für sie gibt es nur Viertelstücke. Jeder soll genauso viel wie auf einem deiner Teller bekommen. Es sind schon {task.stored} Viertelstücke da.</p>
      {!done&&[{label:"Viertelstücke pro neuem Gast",value:each,set:setEach},{label:"Zusätzlich benötigte Viertelstücke",value:missing,set:setMissing}].map(f=><label key={f.label} className="flex items-center justify-between">{f.label}
        <input aria-label={f.label} disabled={locked} inputMode="numeric" value={f.value} onChange={e=>f.set(e.target.value)} className="w-16 rounded border p-2"/></label>)}</>}
    {done?<p role="status">{task.solution}</p>:<Button disabled={locked||(second&&(!each||!missing))} onClick={check}>{second?"Vorrat prüfen":"Teller vergleichen"}</Button>}
  </section>;
}
