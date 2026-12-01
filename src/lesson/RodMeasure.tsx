import { useState } from "react";
import { errorLabels, inspectRow, misplacedRow, properRow, reasons, rodNames, type RodError, type RodKind } from "@/game/rodMeasure";
import type { RodMeasureTask } from "@/game/types";
import { Button } from "@/ui/Button";
import type { FormatProps } from "./formats";

const otherUnit = (unit:RodKind):RodKind => unit === "short" ? "long" : "short";
const tip = {
  ...errorLabels,
  short:"Die Stabreihe reicht noch nicht bis ans Ende der Kante.",
  long:"Deine Stabreihe reicht über das Ende der Kante hinaus.",
};
const smallButton="min-h-11 rounded-xl border bg-white px-3";
const lastMark=(task:RodMeasureTask)=>task.start+task.length+2;
const unitLabel=(unit:RodKind)=>unit==="short"?"Kurze Messstäbe":"Lange Messstäbe";

function Board({task,unit,row,title,cursor}:{task:RodMeasureTask;unit:RodKind;row:number[];title:string;cursor?:number}) {
  const scale=lastMark(task);
  const position=(n:number)=>`${100*n/scale}%`;
  const width=task[unit];
  const sorted=[...row].sort((a,b)=>a-b);
  return <figure className="grid gap-1">
    <figcaption className="font-bold">{title}</figcaption>
    <div role="img" aria-label={`${task.object}, Start an Marke ${task.start}, Ende an Marke ${task.start+task.length}. Ein ${unit==="short"?"kurzer":"langer"} Stab reicht über ${width} Markenschritte. ${sorted.length ? "Stäbe von "+sorted.map(n=>n+" bis "+(n+width)).join(", "):"Noch keine Stäbe."}`}
      className="relative mx-1 h-[6.5rem]">
      <div aria-hidden="true" className="absolute inset-0">
        <div className="absolute top-5 h-5 rounded-sm border-y-2 border-amber-900 bg-amber-200" style={{left:position(task.start),width:position(task.length)}}/>
        <span className="absolute top-0 text-xs font-bold" style={{left:position(task.start)}}>Start</span>
        <span className="absolute top-0 -translate-x-full text-xs font-bold" style={{left:position(task.start+task.length)}}>Ende</span>
        {Array.from({length:scale+1},(_,n)=><i key={n} className="absolute top-11 h-2 border-l border-ink/50" style={{left:position(n)}}/>)}
        {[task.start,task.start+task.length].map(n=><i key={n} className="absolute top-4 h-[4.5rem] border-l-2 border-dashed border-ink" style={{left:position(n)}}/>)}
        {sorted.map(n=><span key={n} className={`absolute top-[3.4rem] h-6 rounded-sm border-2 border-ink ${unit==="short"?"bg-sky-400/65":"bg-amber-400/65"}`}
          style={{left:position(n),width:position(width)}}/>)}
        {cursor!==undefined&&<span className="absolute top-[5rem] flex h-3 items-end justify-center border-b-2 border-x-2 border-grape" style={{left:position(cursor),width:position(width)}}/>}
      </div>
    </div>
  </figure>;
}

function RowEditor({task,unit,initial,title,locked,checkLabel,onCheck}:{
  task:RodMeasureTask;unit:RodKind;initial:number[];title:string;locked:boolean;checkLabel:string;onCheck:(row:number[])=>void;
}) {
  const [row,setRow]=useState(initial);
  const [cursor,setCursor]=useState(task.start);
  const width=task[unit],max=lastMark(task)-width;
  const occupied=row.includes(cursor);
  function change() {
    if (occupied) setRow(row.filter(n=>n!==cursor));
    else { setRow([...row,cursor]); setCursor(Math.min(max,cursor+width)); }
  }
  return <section className="grid gap-2">
    <Board task={task} unit={unit} row={row} title={title} cursor={cursor}/>
    <fieldset disabled={locked} className="grid gap-2">
      <legend>{unitLabel(unit)} · {row.length} gelegt</legend>
      <label className="grid gap-1">Stab anlegen von Marke {cursor} bis {cursor+width}
        <input aria-label="Anfang des Messstabs" aria-valuetext={`Marke ${cursor}, Stabende bei ${cursor+width}`}
          className="h-11 w-full accent-grape" type="range" min="0" max={max} value={cursor} onChange={event=>setCursor(Number(event.target.value))}/>
      </label>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={smallButton} disabled={cursor===0} onClick={()=>setCursor(cursor-1)}>Eine Marke nach links</button>
        <button type="button" className={smallButton} disabled={cursor===max} onClick={()=>setCursor(cursor+1)}>Eine Marke nach rechts</button>
        <button type="button" className={smallButton} onClick={change}>{occupied?"Stab hier wegnehmen":"Stab hier ablegen"}</button>
      </div>
      {initial.length>0&&<div className="flex flex-wrap gap-2">{[-1,1].map(step=>
        <button type="button" key={step} disabled={!row.length || row.some(n=>n+step<0 || n+step>max)} className={smallButton}
          onClick={()=>setRow(row.map(n=>n+step))}>Ganze Reihe nach {step<0?"links":"rechts"}</button>)}</div>}
      <Button disabled={locked||!row.length} onClick={()=>onCheck(row)}>{checkLabel}</Button>
    </fieldset>
  </section>;
}

type Stage="choose"|"first"|"second"|"explain"|"diagnose"|"repair";
export function RodMeasure({task,status,onAnswer}:FormatProps<RodMeasureTask>) {
  const [stage,setStage]=useState<Stage>("choose");
  const [first,setFirst]=useState<RodKind>("short");
  const [reason,setReason]=useState<number|null>(null);
  const [error,setError]=useState<RodError|null>(null);
  const locked=status!=="ask";
  const finished=status==="right"||status==="reveal";
  const second=otherUnit(first);
  const measure=stage==="first"||stage==="second";
  const unit=stage==="first"?first:second;
  const faulty=misplacedRow(task);
  function checkRow(row:number[],kind:RodKind) {
    const result=inspectRow(task.start,task.length,task[kind],row);
    if(result!=="ok") { onAnswer(false,tip[result]); return; }
    if(stage==="repair")onAnswer(true);
    else setStage(stage==="first"?"second":"explain");
  }
  function explain() {
    if(reason===0)setStage("diagnose");
    else onAnswer(false,"Schau auf die beiden Reihen. Die Kante endet immer an derselben Stelle. Was ist bei den Stäben verschieden?");
  }
  function diagnose() {
    if(error===task.error)setStage("repair");
    else onAnswer(false,"Prüfe zuerst die Startmarke und dann die Übergänge zwischen den Stäben.");
  }
  const ordered=[first,second];
  return <section className="grid gap-3">
    <p>Du misst die <b>{task.object}</b>. Die Startmarke liegt bei {task.start}, das Ende bei {task.start+task.length}. Die Marken helfen beim Anlegen. Gemessen wird in Stäben.</p>
    {stage==="choose"&&!finished&&<fieldset disabled={locked}><legend className="font-bold">Womit möchtest du zuerst messen?</legend>
      <div className="flex flex-wrap gap-2">{(["short","long"] as const).map(kind=><button type="button" key={kind} className={smallButton}
        onClick={()=>{setFirst(kind);setStage("first");}}>{unitLabel(kind)}</button>)}</div></fieldset>}
    {measure&&!finished&&<>
      {stage==="second"&&<p role="status">Die Kante ist {task.length/task[first]} {rodNames[first]} Stäbe lang. Miss sie jetzt mit den anderen Stäben.</p>}
      <RowEditor key={stage} task={task} unit={unit} initial={[]} title={`Lege ${rodNames[unit]} Stäbe vom Start bis zum Ende`} locked={locked} checkLabel="Messung prüfen" onCheck={row=>checkRow(row,unit)}/>
    </>}
    {(stage==="explain"||finished)&&<>
      {ordered.map(kind=><Board key={kind} task={task} unit={kind} row={properRow(task.start,task.length,task[kind])}
        title={`Dieselbe Kante · ${task.length/task[kind]} ${rodNames[kind]} Stäbe`}/>)}
      {finished?<p>{reasons[0]}</p>:<fieldset disabled={locked} className="grid gap-1"><legend className="font-bold">Warum brauchst du weniger lange Stäbe?</legend>
        {task.reasons.map(i=><label key={i} className="flex min-h-11 items-center gap-2"><input type="radio" name={task.id+"-reason"} checked={reason===i} onChange={()=>setReason(i)}/>{reasons[i]}</label>)}
        <Button disabled={locked||reason===null} onClick={explain}>Erklärung prüfen</Button></fieldset>}
    </>}
    {(stage==="diagnose"||finished)&&<>
      <Board task={task} unit={task.repairUnit} row={faulty} title="So hat Kim gemessen"/>
      {finished?<p>{errorLabels[task.error]}</p>:<fieldset disabled={locked} className="grid gap-1"><legend className="font-bold">Was ist bei Kims Messung schiefgegangen?</legend>
        {(Object.keys(errorLabels) as RodError[]).map(kind=><label key={kind} className="flex min-h-11 items-center gap-2">
          <input type="radio" name={task.id+"-error"} checked={error===kind} onChange={()=>setError(kind)}/>{errorLabels[kind]}</label>)}
        <Button disabled={locked||!error} onClick={diagnose}>Fehler prüfen</Button></fieldset>}
    </>}
    {stage==="repair"&&!finished&&<RowEditor task={task} unit={task.repairUnit} initial={faulty} title="Repariere Kims Messung"
      locked={locked} checkLabel="Reparatur prüfen" onCheck={row=>checkRow(row,task.repairUnit)}/>}
    {finished&&<Board task={task} unit={task.repairUnit} row={properRow(task.start,task.length,task[task.repairUnit])} title="So liegen die Messstäbe richtig"/>}
  </section>;
}
