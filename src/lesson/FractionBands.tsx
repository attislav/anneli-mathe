import { useState } from "react";
import { bandLengths } from "@/game/fractionBands";
import type { FractionBandTask } from "@/game/types";
import { Button } from "@/ui/Button";
import type { FormatProps } from "./formats";

function Band({ name, total, colored, onChange, disabled }: {name:string;total:number;colored:number;onChange?:(n:number)=>void;disabled:boolean}) {
  return <section aria-label={name} className="grid gap-1">
    <h3 className="font-bold">{name}</h3>
    <div role="img" aria-label={`${colored} von ${total} gleich großen Teilen gefärbt`}
      className="grid h-10 w-full overflow-hidden rounded border-2 border-ink"
      style={{gridTemplateColumns:`repeat(${total},minmax(0,1fr))`}}>
      {Array.from({length:total},(_,i)=><span key={i} aria-hidden="true"
        className={"grid place-items-center border-r border-ink last:border-r-0 "+(i<colored?"bg-grape text-white":"bg-white")}>{i<colored?"●":""}</span>)}
    </div>
    <div className="flex items-center justify-between gap-2">
      <span aria-live={onChange?"polite":undefined}>{colored} von {total} Teilen</span>
      {onChange&&<div className="flex gap-2">
        <button type="button" aria-label={`${name}: ein Stück weniger färben`} className="min-h-11 min-w-11 rounded-xl border bg-white"
          disabled={disabled||colored===0} onClick={()=>onChange(colored-1)}>−</button>
        <button type="button" aria-label={`${name}: ein Stück mehr färben`} className="min-h-11 min-w-11 rounded-xl border bg-white"
          disabled={disabled||colored===total} onClick={()=>onChange(colored+1)}>+</button>
      </div>}
    </div>
  </section>;
}

export function FractionBands({ task, status, onAnswer }:FormatProps<FractionBandTask>) {
  const [stage,setStage]=useState<"choose"|"match"|"measure">("choose");
  const [a,setA]=useState(0), [b,setB]=useState(0);
  const [piece,setPiece]=useState(""), [length,setLength]=useState("");
  const locked=status!=="ask";
  const finished=status==="right" || status==="reveal";
  const colored=finished && (a===0||a===task.parts) ? 1 : a;
  const expected=bandLengths(task,colored);
  const fineParts=task.parts*task.factor;
  function check() {
    if(locked)return;
    if(stage==="choose") {
      if(a>0 && a<task.parts)setStage("match");
      return;
    }
    if(stage==="match") {
      if(b!==expected.fine)onAnswer(false,b<expected.fine?"Dein zweiter Farbstreifen ist kürzer. Färbe dort noch Stücke dazu."
        :"Dein zweiter Farbstreifen ist länger. Nimm auf Band B Farbe zurück.");
      else setStage("measure");
      return;
    }
    if(!/^\d+$/.test(piece)||Number(piece)!==expected.piece)onAnswer(false,`Teile die gesamten ${task.centimeters} cm gleichmäßig auf ${task.parts} große Stücke auf.`);
    else if(!/^\d+$/.test(length)||Number(length)!==expected.length)onAnswer(false,`Nimm die Länge eines großen Stücks so oft, wie du Stücke auf Band A gefärbt hast.`);
    else onAnswer(true);
  }
  return <section className="grid gap-3">
    {!finished && stage==="choose" && <p>{task.parts===2 ? "Färbe auf Band A eine Hälfte. Eines der beiden Stücke bleibt frei." :
      "Wähle auf Band A deinen eigenen Anteil. Färbe mindestens ein Stück und lass mindestens ein Stück frei."}</p>}
    <Band name="Band A" total={task.parts} colored={colored} disabled={locked} onChange={!finished&&stage==="choose"?setA:undefined}/>
    {(stage!=="choose"||finished) && <>
      {stage==="match" && !finished && <p>Auf Band B ist jedes große Stück in {task.factor} kleine geteilt. Färbe bis zur gleichen Stelle wie auf Band A.</p>}
      <Band name="Band B" total={fineParts} colored={finished?expected.fine:b} disabled={locked} onChange={!finished&&stage==="match"?setB:undefined}/>
    </>}
    {(stage==="measure"||finished) && <p className="rounded-xl bg-sky-light p-2">
      {colored} von {task.parts} großen Stücken sind so viel wie {expected.fine} von {fineParts} kleinen Stücken.
    </p>}
    {finished ? <p className="font-bold">Bei {task.centimeters} cm Gesamtlänge misst ein großes Stück {expected.piece} cm.
      Der farbige Abschnitt misst {expected.length} cm.</p> : <>
      {stage==="measure" && <fieldset className="grid gap-2" disabled={locked}>
        <legend className="font-bold">Stell dir Band A mit {task.centimeters} cm Gesamtlänge vor.</legend>
        <label>Wie lang ist eines der {task.parts} gleich großen Stücke? <input aria-label="Länge eines großen Stücks" inputMode="numeric"
          className="w-16 rounded-lg border p-2" value={piece} onChange={e=>setPiece(e.target.value)}/> cm</label>
        <label>Wie lang ist dein farbiger Abschnitt? <input aria-label="Länge des farbigen Abschnitts" inputMode="numeric"
          className="w-16 rounded-lg border p-2" value={length} onChange={e=>setLength(e.target.value)}/> cm</label>
      </fieldset>}
      <Button disabled={locked || (stage==="choose" && (a===0||a===task.parts)) || (stage==="measure" && (!piece||!length))} onClick={check}>
        {stage==="choose"?"Meinen Anteil übernehmen":stage==="match"?"Bänder vergleichen":"Längen prüfen"}
      </Button>
    </>}
  </section>;
}
