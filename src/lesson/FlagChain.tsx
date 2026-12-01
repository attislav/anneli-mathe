import {useState} from "react";
import {flagClueText,flagFits,flagSeats,matchingFlags} from "@/game/flagChain";
import type {FlagsTask} from "@/game/types";
import {Button} from "@/ui/Button";
import type {FormatProps} from "./formats";

const chainText=(order:number[],names:string[])=>order.map(i=>names[i]).join(" → ");
const chip="min-h-11 rounded-xl border-2 px-2";
export function FlagChain({task,status,onAnswer}:FormatProps<FlagsTask>){
  const [order,setOrder]=useState(task.start);
  const [first,setFirst]=useState<number[]|null>(null);
  const [swap,setSwap]=useState<number|null>(null);
  const [seats,setSeats]=useState<number[]>([]);
  const [probe,setProbe]=useState("");
  const finished=status==="right"||status==="reveal";
  const locked=status!=="ask";
  const clues=first||finished?task.retained:[...task.retained,task.removed];
  const options=matchingFlags(task.names.length,task.retained);
  const possible=flagSeats(options,task.focus);
  const target=task.names[task.focus];
  function move(at:number){
    if(locked)return;
    if(swap===null){setSwap(at);return;}
    if(swap!==at){
      const updated=[...order];[updated[swap],updated[at]]=[updated[at],updated[swap]];setOrder(updated);
    }
    setSwap(null);setProbe("");
  }
  function testChain(){
    const missed=clues.find(c=>!flagFits(order,c));
    if(first){
      setProbe(missed?"Hier passt die Karte noch nicht: "+flagClueText(task.names,missed):
        `Diese Probekette passt. „${target}“ hängt auf Platz ${order.indexOf(task.focus)+1}.`);
    }else if(missed)onAnswer(false,"Schau auf diese Hinweiskarte: "+flagClueText(task.names,missed));
    else{setFirst([...order]);setSwap(null);setProbe("");}
  }
  function checkSeats(){
    const wrong=seats.find(s=>!possible.includes(s));
    if(wrong!==undefined){onAnswer(false,`Probiere, „${target}“ auf Platz ${wrong+1} zu hängen. Kannst du die übrigen Hinweiskarten damit erfüllen?`);return;}
    if(possible.some(s=>!seats.includes(s))){onAnswer(false,"Es ist noch ein weiterer Platz möglich. Tausche in der Probekette zwei Wimpel und prüfe erneut.");return;}
    onAnswer(true);
  }
  const sample=(first??matchingFlags(task.names.length,[...task.retained,task.removed])[0]);
  return <section className="grid gap-3">
    {(first||finished)&&<div className="rounded-xl bg-sky-light p-2"><p><b>{first?"Meine erste Kette":"Eine passende erste Kette"}</b> · {chainText(sample,task.names)}</p>
      <p>Diese Karte wird weggenommen: {flagClueText(task.names,task.removed)}</p></div>}
    <div><h3 className="font-bold">{first||finished?"Diese Hinweise gelten weiterhin":"Deine Hinweiskarten"}</h3>
      <ul className="list-disc pl-5">{clues.map((c,i)=><li key={i}>{flagClueText(task.names,c)}</li>)}</ul></div>
    {!finished&&<>
      <p>{first?`Auf welchen Plätzen kann „${target}“ jetzt hängen? Baue bei Bedarf Probeketten.`:
        "Ordne die Wimpel so, dass alle Hinweise passen. Tippe zwei Plätze an, um ihre Wimpel zu tauschen."}</p>
      <div role="group" aria-label="Wimpelkette von links nach rechts" className="flex flex-wrap gap-1">
        {order.map((animal,i)=><button type="button" className={chip+(swap===i?" bg-sun-light":" bg-white")} key={i} aria-pressed={swap===i}
          aria-label={`Platz ${i+1}, ${task.names[animal]}`} disabled={locked} onClick={()=>move(i)}>
          <span className="block text-xs">Platz {i+1}</span>{task.names[animal]}</button>)}
      </div>
      {swap!==null&&<p role="status">Platz {swap+1} ist gewählt. Tippe den Tauschplatz an.</p>}
      <Button disabled={locked||swap!==null} tone={first?"white":"leaf"} onClick={testChain}>{first?"Probekette prüfen":"Meine Kette prüfen"}</Button>
      {probe&&<p role="status" className="rounded-lg bg-sky-light p-2">{probe}</p>}
    </>}
    {(first||finished)&&<fieldset disabled={locked}><legend className="font-bold">{finished?"Mögliche Plätze für ":"Markiere alle möglichen Plätze für "}{target}</legend>
      <div className="flex flex-wrap gap-1">{task.names.map((_,i)=><label key={i} className={chip+" flex items-center gap-1 bg-white"}>
        <input type="checkbox" checked={finished?possible.includes(i):seats.includes(i)} onChange={()=>setSeats(seats.includes(i)?seats.filter(s=>s!==i):[...seats,i])}/>Platz {i+1}
      </label>)}</div></fieldset>}
    {first&&!finished&&<Button disabled={locked||!seats.length} onClick={checkSeats}>Meine Plätze prüfen</Button>}
    {finished&&<details className="rounded-xl border p-2"><summary className="min-h-11 cursor-pointer py-2">Eine Beispielkette für jeden möglichen Platz</summary>
      <ul>{possible.map(pos=><li key={pos}>Platz {pos+1}: {chainText(options.find(o=>o[pos]===task.focus)!,task.names)}</li>)}</ul></details>}
  </section>;
}
