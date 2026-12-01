import { useState } from "react";
import { askCards, cardQuestionText, finishCardTrail, fitsCardQuestion, type CardQuestion, type CardStep } from "@/game/questionCards";
import type { QuestionCardTask } from "@/game/types";
import { Button } from "@/ui/Button";
import type { FormatProps } from "./formats";

function Trail({steps}:{steps:CardStep[]}) {
  if(!steps.length)return null;
  return <ol className="grid gap-2 rounded-xl bg-sky-light p-3">{steps.map((step,i)=><li key={i}>
    {cardQuestionText(step.question)} <b>{step.answer?"Ja":"Nein"}.</b> Übrig: {step.after.join(", ")}.
  </li>)}</ol>;
}

export function QuestionCards({task,status,onAnswer}:FormatProps<QuestionCardTask>) {
  const [trail,setTrail]=useState<CardStep[]>([]);
  const [pending,setPending]=useState<CardStep|null>(null);
  const [kind,setKind]=useState<CardQuestion["kind"]>("greater");
  const [threshold,setThreshold]=useState<number|null>(null);
  const [count,setCount]=useState("");
  const [witness,setWitness]=useState<number|null>(null);
  const [notice,setNotice]=useState("");
  const remaining=trail.at(-1)?.after??task.numbers;
  const choices=kind==="ends"?[...new Set(remaining.map(n=>n%10))].sort((a,b)=>a-b):remaining;
  const value=threshold!==null&&choices.includes(threshold)?threshold:choices[Math.floor((choices.length-1)/2)];
  const question:CardQuestion=kind==="even"?{kind}:{kind,value};
  const locked=status!=="ask";
  const finished=status==="right"||status==="reveal";
  function check() {
    if(locked)return;
    if(pending){
      if(witness===null)return;
      if(pending.after.includes(witness)){
        onAnswer(false,`Prüfe die ${witness} mit deiner Frage. Ihre Antwort wäre ebenfalls „${pending.answer?"Ja":"Nein"}“. Diese Karte darf bleiben.`);
        return;
      }
      setTrail([...trail,pending]);setPending(null);setWitness(null);setCount("");setThreshold(null);setNotice("");
      if(pending.after.length===1)onAnswer(true);
      return;
    }
    const yes=remaining.filter(n=>fitsCardQuestion(n,question)).length;
    if(yes===0||yes===remaining.length){
      setNotice(`Hier antworten alle Karten mit ${yes?"Ja":"Nein"}. Versuche eine Frage, die die Karten in zwei Gruppen teilt.`);return;
    }
    if(!/^\d+$/.test(count) || Number(count)!==yes){
      onAnswer(false,"Lies deine Frage für jede Karte einzeln. Zähle alle Karten, für die die Antwort Ja wäre.");return;
    }
    setPending(askCards(remaining,task.secret,question));setNotice("");
  }
  if(finished) {
    const chosen=pending?[...trail,pending]:trail;
    const final=chosen.at(-1)?.after??task.numbers;
    const example=finishCardTrail(final,task.secret);
    return <section className="grid gap-2">
      {chosen.length>0&&<><h3 className="font-bold">Deine Fragen</h3><Trail steps={chosen}/></>}
      {example.length>0&&<><h3 className="font-bold">So lässt sich die Zahl weiter eingrenzen</h3><Trail steps={example}/></>}
      <strong>Auf der verdeckten Karte steht {task.secret}.</strong>
    </section>;
  }
  return <section className="grid gap-3">
    {trail.length>0&&<details className="rounded-xl border p-2"><summary className="cursor-pointer">Meine bisherigen Fragen ({trail.length})</summary><Trail steps={trail}/></details>}
    {pending&&<p role="status" className="rounded-xl bg-sun-light p-3">{cardQuestionText(pending.question)} Meine Antwort ist <b>{pending.answer?"Ja":"Nein"}.</b> Zeige eine Karte, zu der diese Antwort nicht passt.</p>}
    <fieldset disabled={locked||!pending}><legend className="font-bold">{pending?"Welche Karte scheidet bei dieser Antwort sicher aus?":"Diese Karten sind noch möglich"}</legend>
      <div className="flex flex-wrap gap-2">{remaining.map(n=>pending
        ? <button key={n} type="button" aria-pressed={witness===n} onClick={()=>setWitness(n)} className={"min-h-11 min-w-11 rounded-xl border-2 px-2 font-bold "+(witness===n?"bg-grape-light border-grape":"bg-white")}>{n}</button>
        : <span key={n} className="grid min-h-11 min-w-11 place-items-center rounded-xl border bg-white px-2 font-bold">{n}</span>)}</div>
    </fieldset>
    {!pending &&
      <fieldset disabled={locked} className="grid gap-2"><legend className="font-bold">Baue deine Ja-Nein-Frage</legend>
        <label>Frageart <select className="min-h-11 rounded-lg border bg-white p-2" value={kind} onChange={e=>{setKind(e.target.value as CardQuestion["kind"]);setThreshold(null);setNotice("");setCount("");}}>
          <option value="greater">Größer als …</option><option value="less">Kleiner als …</option><option value="even">Gerade Zahl?</option><option value="ends">Endet auf …</option>
        </select></label>
        {kind!=="even"&&<label>{kind==="ends"?"Endziffer":"Vergleichszahl"} <select className="min-h-11 rounded-lg border bg-white p-2"
          value={value} onChange={e=>{setThreshold(Number(e.target.value));setNotice("");setCount("");}}>{choices.map(n=><option key={n}>{n}</option>)}</select></label>}
        <p className="rounded-xl bg-sky-light p-2">{cardQuestionText(question)}</p>
        <label>Für wie viele der {remaining.length} Karten wäre die Antwort Ja?
          <input aria-label="Anzahl der Ja-Karten" inputMode="numeric" className="ml-1 w-16 rounded-lg border p-2" value={count} onChange={e=>setCount(e.target.value)}/></label>
        {/^\d+$/.test(count)&&Number(count)<=remaining.length&&<p>Du erwartest {Number(count)} Ja-Karten und {remaining.length-Number(count)} Nein-Karten.</p>}
      </fieldset>}
    {notice&&<p role="status">{notice}</p>}
    <Button disabled={locked || (pending?witness===null:!count)} onClick={check}>{pending?"Aussortierte Karte prüfen":"Meine Frage stellen"}</Button>
  </section>;
}
