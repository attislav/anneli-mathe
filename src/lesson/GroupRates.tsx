import {useState} from "react";
import {cheaper,rateIssue,rateTotal} from "@/game/groupRates";
import type {GroupRateTask} from "@/game/types";
import {Button} from "@/ui/Button";
import type {FormatProps} from "./formats";

export function GroupRates({task,status,onAnswer}:FormatProps<GroupRateTask>){
  const [second,setSecond]=useState(false);
  const [entries,setEntries]=useState(["",""]);
  const [choice,setChoice]=useState<number|null>(null);
  const done=status==="right"||status==="reveal",locked=status!=="ask";
  const count=second?task.changed:task.initial;
  const delta=task.changed-task.initial;
  const choices=[...task.rates.map(rate=>rate.name+" ist günstiger"),"Beide kosten gleich viel"];
  function plan(children:number){
    const costs=task.rates.map(rate=>rateTotal(rate,children));
    return <div key={children} className="rounded-xl bg-sky-light p-2"><strong>{children} Kinder</strong>
      {task.rates.map((rate,i)=><p key={rate.name}>{rate.name}: {children} × {rate.each} € + {rate.once} € = {costs[i]} €</p>)}
      <p className="font-bold">{choices[cheaper(costs)]}.</p></div>;
  }
  function check(){
    if(choice===null||locked)return;
    const issue=rateIssue(task,second,entries,choice);
    if(issue){onAnswer(false,issue);return;}
    if(second){onAnswer(true);return;}
    setSecond(true);setEntries(["",""]);setChoice(null);
  }
  return <section className="grid gap-3">
    <p>Ihr bucht für alle Kinder <strong>ein Angebot</strong> für denselben Kurs.</p>
    <div className="grid grid-cols-2 gap-2">{task.rates.map(rate=><article key={rate.name} className="rounded-xl border bg-white p-2">
      <h3 className="font-bold">Angebot {rate.name}</h3>
      <p>Einmal für die Gruppe: <strong>{rate.once} €</strong></p><p>Für jedes Kind: <strong>{rate.each} €</strong></p>
    </article>)}</div>
    {(second||done)&&plan(task.initial)}
    {done?plan(task.changed):<>
      <h3 className="font-bold">{second?"Die Gruppe ändert sich":"Die erste Gruppe"}</h3>
      {second&&<p>{Math.abs(delta)===1?(delta>0?"Ein Kind kommt dazu.":"Ein Kind kann nicht mitkommen."):(Math.abs(delta)+" Kinder "+(delta>0?"kommen dazu.":"können nicht mitkommen."))}</p>}
      <p>Jetzt buchen <strong>{count} Kinder</strong>. Was kostet jedes Angebot insgesamt?</p>
      <details className="rounded-xl bg-grape-light p-2"><summary className="cursor-pointer">Rechenhilfe aufklappen</summary>
        {task.rates.map(rate=><p key={rate.name}>{rate.name}: {second?rateTotal(rate,task.initial)+" € "+(delta>0?"+":"−")+" "+Math.abs(delta)+" × "+rate.each+" €":count+" × "+rate.each+" € + "+rate.once+" €"}</p>)}
      </details>
      {task.rates.map((rate,i)=><label key={rate.name} className="flex items-center justify-between gap-2">
        {rate.name} insgesamt in Euro<input aria-label={rate.name+" insgesamt in Euro"} inputMode="numeric" disabled={locked}
          value={entries[i]} className="w-20 rounded border p-2" onChange={e=>setEntries(entries.map((v,j)=>j===i?e.target.value:v))}/></label>)}
      <fieldset disabled={locked} className="flex flex-wrap gap-1"><legend>Welche Aussage passt?</legend>
        {choices.map((text,i)=><button type="button" key={text} aria-pressed={choice===i}
          className={"rounded-xl border p-2 "+(choice===i?"bg-grape text-white":"bg-white")} onClick={()=>setChoice(i)}>{text}</button>)}
      </fieldset>
      <Button disabled={locked||entries.some(v=>!v)||choice===null} onClick={check}>{second?"Neue Buchung prüfen":"Erste Buchung prüfen"}</Button>
    </>}
  </section>;
}
