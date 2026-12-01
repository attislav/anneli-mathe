import {useState} from "react";
import {catchSignal,robotPositions,robotProof} from "@/game/robotPace";
import type {RobotTask} from "@/game/types";
import {Button} from "@/ui/Button";
import type {FormatProps} from "./formats";
function Track({name,position,limit}:{name:string;position:number;limit:number}){
 return <div><p>{name}: Feld {position}</p><div role="img" aria-label={name+" auf Feld "+position+", Bahn von 0 bis "+limit} className="relative mx-3 h-6 border-b-2 border-slate-400">
  <span aria-hidden="true" className="absolute bottom-0 -translate-x-1/2 rounded bg-grape px-1 text-xs text-white" style={{left:(100*position/limit)+"%"}}>{name==="Karo"?"◆":"●"}</span></div></div>;
}
export function RobotPace({task,status,onAnswer}:FormatProps<RobotTask>){
 const [tick,setTick]=useState(0),[stage,setStage]=useState(0),[when,setWhen]=useState<number|undefined>(),[a,setA]=useState(""),[b,setB]=useState("");
 const lock=status!=="ask",done=status==="right"||status==="reveal";
 const [fast,slow]=task.names;
 const first=catchSignal(task,task.headStart)!,next=catchSignal(task,task.newStart);
 const cap=Math.max(...robotPositions(task,Math.max(task.headStart,task.newStart),task.signals));
 function report(lead:number,at:number|null){
   const [x,y]=robotPositions(task,lead,at??task.signals);
   return (at===null?"Bis Signal "+task.signals+" hat "+fast+" noch nicht aufgeholt.":"Beim Signal "+at+" ist "+fast+" zum ersten Mal gleichauf oder vorne.")+" "+fast+" steht auf "+x+", "+slow+" auf "+y+".";
 }
 if(done&&stage===0)return <section className="grid gap-2"><strong>Die Fahrt mit Startplatz {task.headStart}</strong><p>{report(task.headStart,first)}</p>
  {robotPositions(task,task.headStart,first).map((position,i)=><Track key={i} name={task.names[i]} position={position} limit={cap}/>)}</section>;
 function check(){
  if(stage===0){
   if(tick!==first)return onAnswer(false,tick<first?"Noch liegt "+fast+" hinten. Fahre beide Roboter ein Signal weiter.":"Schau ein Signal zurück: War "+fast+" da schon gleichauf oder vorne?");
   setStage(1);return;
  }
  const issue=robotProof(task,when===-1?null:when!,a,b);onAnswer(!issue,issue??undefined);
 }
 return <section className="grid gap-3"><p>Beide fahren in dieselbe Richtung. Bei jedem Signal fährt <b>{fast} {task.fast} Felder</b> und <b>{slow} {task.slow} {task.slow===1?"Feld":"Felder"}</b>. Vergleiche die Plätze jeweils nach einem ganzen Signal.</p>
 {stage===0&&!done?<><p>{fast} startet bei 0, {slow} mit Vorsprung bei {task.headStart}. Finde das erste Signal, bei dem {fast} gleichauf oder vorne ist.</p>
 <div className="rounded-xl bg-sky-light p-2" aria-live="polite"><strong>{tick===0?"Start":"Signal "+tick}</strong>{robotPositions(task,task.headStart,tick).map((position,i)=><Track key={i} name={task.names[i]} position={position} limit={cap}/>)}</div>
 <div className="flex gap-2"><button type="button" className="rounded border p-2" disabled={lock||tick===0} onClick={()=>setTick(tick-1)}>Ein Signal zurück</button>
 <button type="button" className="rounded border p-2" disabled={lock||tick===task.signals} onClick={()=>setTick(tick+1)}>Beide ein Signal weiter</button></div></>:
 <><p className="rounded-xl bg-sky-light p-2"><b>Erster Versuch mit Startplatz {task.headStart}.</b> {report(task.headStart,first)}</p>
 <p><b>Neuer Versuch:</b> {slow} startet jetzt bei <b>{task.newStart}</b>. {fast} beginnt wieder bei 0. Es gibt {task.signals} Signale mit denselben Schrittweiten.</p>
 {done?<p>{report(task.newStart,next)}</p>:<><fieldset disabled={lock}><legend>Wann ist {fast} zum ersten Mal gleichauf oder vorne?</legend>{[...Array.from({length:task.signals},(_,i)=>i+1),-1].map(n=><button type="button" key={n} aria-pressed={n===when}
 onClick={()=>{setWhen(n);setA("");setB("");}} className={"m-1 rounded border p-2 "+(n===when?"bg-grape text-white":"bg-white")}>{n===-1?"Bis zum letzten Signal noch nicht":"Signal "+n}</button>)}</fieldset>
 {when!==undefined&&<><strong>Belege deine Wahl mit beiden Plätzen bei Signal {when===-1?task.signals:when}.</strong>{[fast,slow].map((name,i)=><label key={name}>{name} steht auf Feld <input aria-label={"Platz "+name} inputMode="numeric" disabled={lock} className="w-16 rounded border p-1" value={i===0?a:b} onChange={e=>i===0?setA(e.target.value):setB(e.target.value)}/></label>)}</>}</>}</>}
 {!done&&<Button disabled={lock||(stage===0?tick===0:when===undefined||!a||!b)} onClick={check}>{stage===0?"Dieses Signal prüfen":"Vorhersage und Beleg prüfen"}</Button>}</section>;
}
