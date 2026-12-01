import {useState} from "react";
import {bridgeIssue,doubleBridge,type AddPair} from "@/game/nearDoubles";
import type {NearDoubleTask} from "@/game/types";
import {Button} from "@/ui/Button";
import type {FormatProps} from "./formats";

function Dots({amount,before,label}:{amount:number;before:number;label:string}){
  return <div role="img" aria-label={label+": jetzt "+amount+" Plättchen, vorher "+before+"."} className="flex flex-wrap gap-0.5">
    {Array.from({length:Math.max(amount,before)},(_,i)=><span key={i} aria-hidden="true" className={"size-5 rounded-full border-2 "+(i===5?"ml-1 ":"")+
      (i>=amount?"border-dashed border-slate-400":i>=before?"border-grape bg-grape-light":"border-sky-800 bg-sky-300")}/>)}
  </div>;
}
function Equation({pair,base}:{pair:AddPair;base:number}){
  const b=doubleBridge(pair,base);
  return <p>{pair.join(" + ")} = {base} + {base} {b.adjust>0?"+":"−"} {Math.abs(b.adjust)} = {b.total}</p>;
}
export function NearDoubles({task,status,onAnswer}:FormatProps<NearDoubleTask>){
  const [base,setBase]=useState<number|null>(null),[firstBase,setFirstBase]=useState<number|null>(null),[second,setSecond]=useState(false);
  const [adjust,setAdjust]=useState(0),[doubled,setDoubled]=useState(""),[total,setTotal]=useState("");
  const done=status==="right"||status==="reveal",locked=status!=="ask",pair=second?task.next:task.first;
  function changeBase(n:number){setBase(n);setAdjust(0);setDoubled("");setTotal("");}
  function check(){
    if(locked||base===null)return;
    const issue=bridgeIssue(pair,base,adjust,doubled,total);
    if(issue)onAnswer(false,issue);
    else if(second)onAnswer(true);
    else{
      setFirstBase(base);setSecond(true);
      changeBase(base===Math.min(...task.first)?Math.max(...task.next):Math.min(...task.next));
    }
  }
  if(done)return <section className="grid gap-3"><strong>{status==="reveal"?"Zwei mögliche Wege":"Dein erster Weg und die andere Verdopplung"}</strong>
    {[...(firstBase===null?task.first:[firstBase,task.first.find(n=>n!==firstBase)!])].map(n=><Equation key={n} pair={task.first} base={n}/>)}
    <strong>Beim neuen Päckchen</strong>{(status==="right"&&base!==null?[base]:task.next).map(n=><Equation key={n} pair={task.next} base={n}/>)}
  </section>;
  return <section className="grid gap-3">
    {second&&firstBase!==null&&<div className="rounded-xl bg-sun-light p-2"><strong>Dein erster Weg</strong><Equation pair={task.first} base={firstBase}/></div>}
    <h3 className="font-bold">{second?"Neue Aufgabe":"Deine Aufgabe"}: {pair.join(" + ")}</h3>
    <div className="grid gap-2 rounded-xl bg-sky-light p-2">{pair.map((n,i)=><div key={i}><span>Reihe {i+1}: {n}</span><Dots amount={n} before={n} label={"Aufgabe, Reihe "+(i+1)}/></div>)}</div>
    {!second?<fieldset disabled={locked}><legend>Welche Zahl möchtest du zuerst verdoppeln?</legend>
      {pair.map(n=><button type="button" key={n} aria-pressed={base===n} className={"m-1 rounded-xl border p-2 "+(base===n?"bg-grape text-white":"bg-white")}
        onClick={()=>{if(base!==n)changeBase(n);}}>{n} + {n} nutzen</button>)}</fieldset>:<p>Probiere diesmal die andere Richtung: Beginne mit {base} + {base}.</p>}
    {base!==null&&<><label className="flex items-center justify-between">Zuerst {base} + {base} = <input aria-label="Verdopplungszahl" inputMode="numeric" value={doubled} disabled={locked}
      onChange={e=>setDoubled(e.target.value)} className="w-16 rounded border p-1"/></label>
      <div className="grid gap-2 rounded-xl border bg-white p-2"><strong>Dein Material nach dem Verdoppeln</strong>
        {pair.map((original,i)=><div key={i}>Reihe {i+1}{original!==base?" · Hier gleichst du aus":""}<Dots amount={base+(original===base?0:adjust)} before={base} label={"Material, Reihe "+(i+1)}/></div>)}
        <p>Verändere die kopierte Reihe, bis sie zur Aufgabe oben passt.</p>
        <div className="flex gap-2">{[-1,1].map(n=><button type="button" key={n} disabled={locked||base+adjust+n<0||base+adjust+n>12}
          className="min-h-11 rounded-xl border px-3" onClick={()=>setAdjust(adjust+n)}>{n===1?"Ein Plättchen dazu":"Ein Plättchen weg"}</button>)}</div>
      </div>
      <label className="flex items-center justify-between">{pair.join(" + ")} = <input aria-label="Summe nach dem Ausgleich" inputMode="numeric" value={total} disabled={locked}
        onChange={e=>setTotal(e.target.value)} className="w-16 rounded border p-1"/></label>
      <Button disabled={locked||!doubled||!total} onClick={check}>{second?"Neuen Weg prüfen":"Meinen Weg prüfen"}</Button>
    </>}
  </section>;
}
