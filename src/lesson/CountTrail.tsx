import {useState} from "react";
import {cellLabel,inspectTrail,trailIssue,type CountCase} from "@/game/countTrail";
import type {CountTrailTask} from "@/game/types";
import {Button} from "@/ui/Button";
import type {FormatProps} from "./formats";
const claims:Record<CountCase,string>={richtig:"Jedes genau einmal",fehlt:"Ein Plättchen fehlt im Zählweg",doppelt:"Eines wurde doppelt gezählt"};
export function CountTrail({task,status,onAnswer}:FormatProps<CountTrailTask>){
  const [collected,setCollected]=useState<number[]>([]),[stage,setStage]=useState(0),[total,setTotal]=useState("");
  const [step,setStep]=useState(0),[kind,setKind]=useState<CountCase|null>(null),[cell,setCell]=useState<number|null>(null);
  const locked=status!=="ask",done=status==="right"||status==="reveal";
  const first=stage===0&&!done,cells=first?task.first:task.second,shown=done?task.trail:task.trail.slice(0,step);
  const fault=inspectTrail(task.second,task.trail);
  function check(){
    if(first){
      if(collected.length!==task.first.length)return onAnswer(false,"Schau auf die offenen Kreise. Einige Plättchen fehlen noch in deinen Gruppen.");
      if(!/^\d+$/.test(total)||Number(total)!==collected.length)return onAnswer(false,"Zähle die vollen Gruppen und die einzelnen Plättchen der letzten Gruppe zusammen.");
      setStage(1);setTotal("");return;
    }
    const issue=trailIssue(task,kind,cell,total);onAnswer(!issue,issue??undefined);
  }
  if(done&&stage===0){
    const groups=Array.from({length:Math.ceil(task.first.length/task.bundle)},(_,i)=>task.first.slice(i*task.bundle,(i+1)*task.bundle));
    return <section className="grid gap-2"><strong>Dein erstes Bild · {task.first.length} Plättchen</strong><p>So kannst du dieselben Plättchen zu Gruppen zusammenfassen:</p>
      {groups.map((group,i)=><div key={i} className="flex flex-wrap gap-1"><strong>Gruppe {i+1}:</strong>{group.map(c=><span key={c} className="rounded-full border bg-sky-100 p-1">{cellLabel(c)}</span>)}</div>)}
      <p>{groups.map(g=>g.length).join(" + ")} = {task.first.length} Plättchen</p></section>;
  }
  return <section className="grid gap-3"><strong>{first?"Sammle die Plättchen in eigenen "+(task.bundle===5?"Fünfergruppen":"Zehnergruppen")+".":"Untersuche einen neuen Zählweg."}</strong>
    <p>{first?"Tippe die Kreise in beliebiger Reihenfolge an. Ein zweiter Tipp legt das Plättchen zurück.":"Die kleinen Zahlen zeigen die Schritte. Eine leere Stelle ohne Kreis ist kein Plättchen."}</p>
    <div className="mx-auto grid w-full max-w-80 grid-cols-5 gap-1">{Array.from({length:25},(_,i)=>{
      if(!cells.includes(i))return <span key={i} aria-hidden="true"/>;
      const visits=shown.flatMap((c,j)=>c===i?[j+1]:[]),active=first?collected.includes(i):cell===i;
      return <button type="button" key={i} disabled={locked||(!first&&(step!==task.trail.length||kind===null||kind==="richtig"))} aria-pressed={active}
        aria-label={"Plättchen "+cellLabel(i)+(first?(active?", eingesammelt":""):", "+(visits.length?"Schritte "+visits.join(" und "):"ohne Schrittnummer"))}
        onClick={()=>first?setCollected(active?collected.filter(c=>c!==i):[...collected,i]):setCell(i)}
        className={"min-h-12 rounded-full border-2 text-sm "+(active?"border-grape bg-grape-light":"border-sky-800 bg-sky-100")}>
        <span className="block text-xs">{cellLabel(i)}</span>{first?(active?"✓":"●"):visits.join("·")||"○"}</button>;
    })}</div>
    {first?<><p>Deine Gruppen</p><div className="flex flex-wrap gap-2">{Array.from({length:Math.ceil(collected.length/task.bundle)},(_,i)=>
      <span key={i} className="rounded border bg-sun-light p-1" aria-label={"Gruppe "+(i+1)+" mit "+collected.slice(i*task.bundle,(i+1)*task.bundle).length+" Plättchen"}>
        {collected.slice(i*task.bundle,(i+1)*task.bundle).map(c=><span key={c} aria-hidden="true">●</span>)}</span>)}</div></>:
    done?<p>{claims[fault.kind]}.{fault.cell!==null?" Schau auf "+cellLabel(fault.cell)+".":""} Der Zählweg hat {task.trail.length} Schritte. Auf dem Feld liegen {cells.length} Plättchen.</p>:
    <><div aria-live="polite">Schritt {step} von {task.trail.length}{step>0?" · "+cellLabel(task.trail[step-1]):""}</div><div className="flex flex-wrap gap-2">
      {[[step-1,"Zurück"],[step+1,"Nächster Schritt"],[task.trail.length,"Ganze Spur zeigen"]].map(([n,label])=><button type="button" key={label} disabled={locked||Number(n)<0||Number(n)>task.trail.length||step===Number(n)}
        className="min-h-10 rounded border p-2" onClick={()=>setStep(Number(n))}>{label}</button>)}</div>
      {step===task.trail.length&&<fieldset disabled={locked}><legend>Was ist beim Zählen passiert?</legend>{(Object.keys(claims) as CountCase[]).map(k=><button key={k} type="button" aria-pressed={kind===k}
        onClick={()=>{setKind(k);setCell(null);}} className={"m-1 rounded border p-2 "+(kind===k?"bg-grape text-white":"bg-white")}>{claims[k]}</button>)}
        {kind!==null&&kind!=="richtig"&&<p>Markiere das betroffene Plättchen im Feld.</p>}</fieldset>}</>}
    {!done&&(first||step===task.trail.length)&&<><label>Wie viele Plättchen liegen insgesamt im Bild? <input aria-label="Anzahl der Plättchen" inputMode="numeric" value={total} disabled={locked} onChange={e=>setTotal(e.target.value)} className="w-16 rounded border p-1"/></label>
      <Button disabled={locked||!total||(!first&&(kind===null||kind!=="richtig"&&cell===null))} onClick={check}>{first?"Eigene Zählung prüfen":"Fremden Zählweg prüfen"}</Button></>}</section>;
}
