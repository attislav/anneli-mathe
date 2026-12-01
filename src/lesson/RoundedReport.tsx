import {useState} from "react";
import {roundingIssue,roundValue} from "@/game/roundedReport";
import type {RoundedReportTask} from "@/game/types";
import {Button} from "@/ui/Button";
import type {FormatProps} from "./formats";

function Neighbours({value,unit}:{value:number;unit:10|100}){
  const left=Math.floor(value/unit)*unit,right=left+unit;
  const x=30+(value-left)/unit*240;
  return <svg viewBox="0 0 300 62" className="mx-auto w-full max-w-sm" role="img"
    aria-label={value+" liegt "+(value-left)+" nach "+left+" und "+(right-value)+" vor "+right+"."}>
    <path d="M30 32H270M30 26v12m120 -12v12m120 -12v12" fill="none" stroke="#334359" strokeWidth="2"/>
    <text x="30" y="55" textAnchor="middle">{left}</text><text x="270" y="55" textAnchor="middle">{right}</text>
    <circle cx={x} cy="32" r="5" fill="#613899"/><text x={x} y="18" textAnchor="middle" fill="#442277">{value}</text>
  </svg>;
}
export function RoundedReport({task,status,onAnswer}:FormatProps<RoundedReportTask>){
  const [transfer,setTransfer]=useState(false),[fields,setFields]=useState(["","",""]),[probe,setProbe]=useState("");
  const done=status==="right"||status==="reveal",locked=status!=="ask";
  const name=task.unit===10?"Zehner":"Hunderter";
  const labels=transfer?["Kleinste mögliche Anzahl","Größte mögliche Anzahl"]:["Tag 1 gerundet","Tag 2 gerundet","Beide Tage ungefähr zusammen"];
  const validProbe=/^\d+$/.test(probe)&&Number(probe)<=task.limit;
  function check(){
    if(locked)return;
    const issue=roundingIssue(task,transfer,fields);
    if(issue)onAnswer(false,issue);
    else if(transfer)onAnswer(true);
    else{setTransfer(true);setFields(["",""]);}
  }
  return <section className="grid gap-3">
    <p>Wir runden auf <strong>{name}</strong>. Genau in der Mitte runden wir nach oben.</p>
    <div className="rounded-xl bg-sky-light p-3"><strong>{task.noun}</strong><p>Tag 1: {task.counts[0]} · Tag 2: {task.counts[1]}</p>
      {(transfer||done)&&<p>Überschlag: {roundValue(task.counts[0],task.unit)} + {roundValue(task.counts[1],task.unit)} = {roundValue(task.counts[0],task.unit)+roundValue(task.counts[1],task.unit)}.</p>}
    </div>
    {!transfer&&!done&&<details className="rounded-xl bg-grape-light p-2"><summary className="cursor-pointer">Die Tageszahlen auf dem Zahlenstrahl ansehen</summary>
      {task.counts.map((n,i)=><Neighbours key={i} value={n} unit={task.unit}/>)}</details>}
    {(transfer||done)&&<p className="rounded-xl bg-sun-light p-3">An einem anderen Tag steht nur <b>„rund {task.reported}“</b> im Bericht. Die genaue Anzahl liegt zwischen 0 und {task.limit}, beide Grenzen zählen mit. Welche kleinste und größte Anzahl wäre möglich?</p>}
    {transfer&&!done&&<details className="rounded-xl bg-grape-light p-2"><summary className="cursor-pointer">Eine eigene Zahl zur Probe runden</summary>
      <label>Zahl zum Ausprobieren <input aria-label="Zahl zum Ausprobieren" inputMode="numeric" className="w-20 rounded border p-1" value={probe} onChange={e=>setProbe(e.target.value)}/></label>
      <p role="status">{validProbe?probe+" gerundet: "+roundValue(Number(probe),task.unit):"Wähle eine ganze Zahl von 0 bis "+task.limit+"."}</p></details>}
    {done?<p role="status">{task.solution}</p>:<>
      {labels.map((label,i)=><label key={label} className="flex items-center justify-between gap-2">{label}
        <input aria-label={label} inputMode="numeric" disabled={locked} className="w-20 rounded border p-2" value={fields[i]}
          onChange={e=>setFields(fields.map((v,j)=>j===i?e.target.value:v))}/></label>)}
      <Button disabled={locked||fields.some(v=>!v)} onClick={check}>{transfer?"Grenzen prüfen":"Überschlag prüfen"}</Button>
    </>}
  </section>;
}
