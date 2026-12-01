import {useState} from "react";
import {packCounts,reasonLabels,remainingPieces,slipIssue,type RestPackData} from "@/game/restPacking";
import type {RestPackTask} from "@/game/types";
import {Button} from "@/ui/Button";
import type {FormatProps} from "./formats";
const bagText=(n:number)=>n===1?"1 Tüte":n+" Tüten";

function PackNote({task,batches}:{task:RestPackData;batches:number[]}){
  const packed=batches.reduce((a,b)=>a+b,0),left=remainingPieces(task,batches);
  return <section className="grid gap-1 rounded-xl bg-sky-light p-2" aria-label="Packprotokoll">
    <strong>Dein Packprotokoll</strong>
    <div className="flex flex-wrap items-center gap-2"><span>Eine volle Tüte:</span><span role="img" aria-label={task.size+" Perlen in einer Tüte"} className="inline-flex max-w-24 flex-wrap gap-1 rounded-b-2xl border-2 border-dashed bg-white p-2">{Array.from({length:task.size},(_,i)=><span key={i} aria-hidden="true" className="size-3 rounded-full bg-grape"/>)}</span></div>
    <div role="img" aria-label={(task.total-left)+" Perlen sind eingepackt, "+left+" liegen noch lose."} className="flex h-5 overflow-hidden rounded border bg-white">{batches.map((n,i)=><span key={i} aria-hidden="true" style={{width:100*n*task.size/task.total+"%"}} className="border-r border-white bg-leaf-dark"/>)}</div>
    {batches.length>0?<p>Volle Tüten in deinen Schritten: {batches.join(" + ")} = {packed}.</p>:<p>Bisher sind 0 Tüten gefüllt.</p>}
    <p>{bagText(packed)} mit je {task.size} Perlen · {left} lose übrig</p>
  </section>;
}
export function RestPacking({task,status,onAnswer}:FormatProps<RestPackTask>){
  const [batches,setBatches]=useState<number[]>([]),[second,setSecond]=useState(false);
  const [reason,setReason]=useState<keyof typeof reasonLabels|null>(null),[full,setFull]=useState(""),[rest,setRest]=useState("");
  const done=status==="right"||status==="reveal",locked=status!=="ask",left=remainingPieces(task,batches);
  function check(){
    if(locked)return;
    if(!second){
      if(left>=task.size){onAnswer(false,"Von den losen Perlen reichen "+task.size+" noch für eine weitere volle Tüte.");return;}
      setSecond(true);
    }else if(reason!==null){const issue=slipIssue(task,reason,full,rest);onAnswer(!issue,issue??undefined);}
  }
  const first=packCounts(task.total,task.size),showOriginal=second||left<task.size;
  return <section className="grid gap-3">
    <p>Der Bastelraum hat <strong>{task.total} Perlen</strong>. In jede Tüte gehören genau <strong>{task.size} Perlen</strong>. Packe so viele volle Tüten wie möglich.</p>
    {showOriginal||!done?<PackNote task={task} batches={batches}/>:<p className="rounded-xl bg-sky-light p-2">Beispiel für die erste Lieferung: {bagText(first.full)} und {first.rest} lose Perlen.</p>}
    {!second&&!done&&<><fieldset disabled={locked}><legend>Wie viele Tüten füllst du in diesem Schritt?</legend><div className="flex flex-wrap gap-1">
      {[1,2,5,10,20].filter(n=>n*task.size<=task.total||n===1).map(n=><button type="button" disabled={n*task.size>left} key={n}
        className="min-h-11 rounded-xl border bg-white px-2 disabled:opacity-40" onClick={()=>setBatches([...batches,n])}>{bagText(n)} füllen</button>)}
    </div></fieldset><button type="button" disabled={!batches.length||locked} className="justify-self-start rounded-lg border p-2"
      onClick={()=>setBatches(batches.slice(0,-1))}>Letzten Packschritt zurücknehmen</button></>}
    {(second||done)&&<><div className="rounded-xl bg-sun-light p-3"><strong>Neue Lieferung: {task.nextTotal} Perlen</strong>
      <p>Auf dem Zettel steht: {bagText(task.slipFull)} mit je {task.size} Perlen. Lose übrig: {task.slipRest}.</p></div>
      {!done&&<><fieldset disabled={locked}><legend>Passt der Zettel? Prüfe Gesamtzahl und Rest.</legend>
        {(Object.keys(reasonLabels) as (keyof typeof reasonLabels)[]).map(r=><button type="button" key={r} aria-pressed={reason===r}
          className={"m-1 rounded-xl border p-2 "+(reason===r?"bg-grape text-white":"bg-white")} onClick={()=>setReason(r)}>{reasonLabels[r]}</button>)}
      </fieldset>
      {[{label:"Richtige Anzahl voller Tüten",v:full,set:setFull},{label:"Richtiger Rest",v:rest,set:setRest}].map(f=><label key={f.label} className="flex items-center justify-between">{f.label}
        <input aria-label={f.label} disabled={locked} inputMode="numeric" value={f.v} onChange={e=>f.set(e.target.value)} className="w-16 rounded border p-2"/></label>)}</>}
    </>}
    {done?<p role="status">{task.solution}</p>:<Button disabled={locked||(second&&(reason===null||!full||!rest))} onClick={check}>{second?"Lieferschein prüfen":"Erste Lieferung fertig"}</Button>}
  </section>;
}
