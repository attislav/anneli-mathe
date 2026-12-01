import {useState} from "react";
import {builtIssue,compareIssue} from "@/game/twiceOrMore";
import type {TwiceTask} from "@/game/types";
import {Button} from "@/ui/Button";
import type {FormatProps} from "./formats";
const names=["Zwei mehr","Doppelt so viele"];
function Counters({count,label}:{count:number;label:string}){
  return <div role="img" aria-label={label+": "+count+" Plättchen"} className="flex flex-wrap gap-2">
    {Array.from({length:Math.ceil(count/5)},(_,group)=><span key={group} aria-hidden="true" className="flex gap-0.5">
      {Array.from({length:Math.min(5,count-group*5)},(_,n)=><span key={n} className="size-4 rounded-full border border-current bg-amber-300"/>)}
    </span>)}
  </div>;
}
export function TwiceOrMore({task,status,onAnswer}:FormatProps<TwiceTask>){
  const [values,setValues]=useState([task.base,task.base]),[second,setSecond]=useState(false);
  const [markers,setMarkers]=useState<number[]>([]),[diff,setDiff]=useState(""),[claims,setClaims]=useState<boolean[]|null>(null);
  const done=status==="right"||status==="reveal",locked=status!=="ask";
  const marked=done&&status==="reveal"?Array.from({length:task.red},(_,i)=>i):markers;
  function check(){
    if(locked)return;
    const issue=second?compareIssue(task,markers,diff,claims??[]):builtIssue(task.base,values);
    if(issue)onAnswer(false,issue);
    else if(second)onAnswer(true);
    else setSecond(true);
  }
  return <section className="grid gap-3">
    {!second&&!done?<><div className="rounded-xl bg-sun-light p-2"><strong>Ausgangsmenge: {task.base} Plättchen</strong><Counters count={task.base} label="Ausgangsmenge"/></div>
      <p>In beiden Schalen liegt die Ausgangsmenge. Verändere jede Schale so, dass ihr Satz stimmt.</p>
      {names.map((name,i)=><fieldset key={name} disabled={locked} className="grid gap-2 rounded-xl border bg-white p-2">
        <legend className="font-bold">{i===0?"Zwei mehr als in der Ausgangsmenge":"Doppelt so viele wie in der Ausgangsmenge"}</legend><Counters count={values[i]} label={name}/><p>{values[i]} Plättchen</p>
        <div className="flex flex-wrap gap-1">{[{label:"Eins weg",n:-1},{label:"Eins dazu",n:1},{label:"Zwei dazu",n:2},{label:"Ausgangsmenge dazu",n:task.base}].map(action=>
          <button type="button" key={action.label} aria-label={name+": "+action.label} disabled={values[i]+action.n<0||values[i]+action.n>22}
            className="min-h-11 rounded border px-2" onClick={()=>setValues(values.map((v,j)=>j===i?v+action.n:v))}>{action.label}</button>)}</div>
      </fieldset>)}</>:<>
      <p>Vorher waren es {task.base} Plättchen: zwei mehr sind {task.base+2}, doppelt so viele sind {task.base*2}.</p>
      <div className="rounded-xl bg-sun-light p-2"><strong>Neue Ausgangsreihe: {task.red} Plättchen</strong><Counters count={task.red} label="Ausgangsreihe"/></div>
      <div className="rounded-xl bg-sky-light p-2"><strong>Blaue Reihe: {task.blue} Plättchen</strong>
        <p>Markiere genau so viele blaue Plättchen, wie in der Ausgangsreihe liegen.</p>
        <div className="flex flex-wrap gap-2">{Array.from({length:Math.ceil(task.blue/5)},(_,group)=><div key={group} className="flex flex-wrap gap-0.5">
          {Array.from({length:Math.min(5,task.blue-5*group)},(_,n)=>{const index=group*5+n;return <button type="button" key={n} disabled={locked}
            aria-label={"Blaues Plättchen "+(index+1)} aria-pressed={marked.includes(index)} className={"size-9 rounded-full border-2 "+(marked.includes(index)?"bg-grape text-white":"bg-white")}
            onClick={()=>setMarkers(markers.includes(index)?markers.filter(v=>v!==index):[...markers,index])}>{marked.includes(index)?"✓":"●"}</button>;})}
        </div>)}</div>
      </div>
      {!done&&<><label>Wie viele blaue Plättchen bleiben zusätzlich? <input aria-label="Zusätzliche Plättchen" disabled={locked} inputMode="numeric"
        value={diff} onChange={e=>setDiff(e.target.value)} className="w-16 rounded border p-1"/></label>
        <fieldset disabled={locked}><legend>Welche Sätze beschreiben die blaue Reihe im Vergleich zur Ausgangsreihe? Wähle alle passenden.</legend>
          {[...names,"Keiner der beiden"].map((name,i)=>{const active=claims!==null&&(i===2?!claims.some(Boolean):claims[i]);return <button key={name} type="button"
            aria-pressed={active} className={"m-1 rounded-xl border p-2 "+(active?"bg-grape text-white":"bg-white")}
            onClick={()=>{if(i===2){setClaims([false,false]);return;}const updated=[...(claims??[false,false])];updated[i]=!updated[i];setClaims(updated.some(Boolean)?updated:null);}}>{name}</button>;})}
        </fieldset></>}
    </>}
    {done?<p role="status">{task.solution}</p>:<Button disabled={locked||(second&&(claims===null||diff===""))} onClick={check}>{second?"Sätze prüfen":"Schalen prüfen"}</Button>}
  </section>;
}
