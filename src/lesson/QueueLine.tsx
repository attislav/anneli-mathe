import {useState} from "react";
import {chooseGap,queueResult} from "@/game/queueLine";
import type {QueueTask} from "@/game/types";
import {Button} from "@/ui/Button";
import type {FormatProps} from "./formats";
function renderLine({names,bottom,selected,onPick}:{names:string[];bottom:boolean;selected?:string;onPick?:(name:string)=>void}){
  const labels=bottom?[...names].reverse():names;
  const front=<strong className="block text-center text-sm">★ Vorne · Platz 1</strong>;
  return <div className="mx-auto w-full max-w-56 rounded-xl bg-sky-light p-2">{!bottom&&front}<div className="grid gap-1">{labels.map(name=>onPick?
    <button type="button" key={name} onClick={()=>onPick(name)} aria-pressed={name===selected} className={"min-h-10 rounded-lg border "+(selected===name?"bg-grape text-white":"bg-white")}>{name}</button>:
    <span key={name} className="rounded border bg-white p-1 text-center">{name}</span>)}</div>{bottom&&front}</div>;
}
export function QueueLine({task,status,onAnswer}:FormatProps<QueueTask>){
  const [picked,setPicked]=useState(""),[before,setBefore]=useState(""),[stage,setStage]=useState(0);
  const [gap,setGap]=useState<number|null>(null),[place,setPlace]=useState(""),[behind,setBehind]=useState("");
  const locked=status!=="ask",target=task.line[task.place-1];
  const example=Array.from({length:task.line.length+1},(_,i)=>i).find(i=>chooseGap(task,i))!;
  const own=gap!==null&&chooseGap(task,gap),result=queueResult(task,own?gap:example);
  function confirm(){
    if(stage===0){
      if(picked!==target)return onAnswer(false,"Schau zuerst, an welchem Ende der Stern steht. Zähle von dort bis Platz "+task.place+".");
      if(!/^\d+$/.test(before)||Number(before)!==task.place-1)return onAnswer(false,"Zähle nur die Kinder zwischen dem Stern und "+target+". Das Kind selbst zählt dabei nicht mit.");
      setStage(1);return;
    }
    if(stage===1){
      if(!own)return onAnswer(false,"Die gewählte Lücke soll "+task.side+" "+task.pivot+" liegen. Schau wieder vom Stern aus.");
      setStage(2);return;
    }
    if(!/^\d+$/.test(place)||Number(place)!==result.place)return onAnswer(false,"Finde "+target+" in deiner neuen Reihe. Zähle die Plätze vom Stern aus.");
    if(!/^\d+$/.test(behind)||Number(behind)!==result.behind)return onAnswer(false,"Zähle nur die Kinder, die nach "+target+" an die Reihe kommen.");
    onAnswer(true);
  }
  if(status==="right"||status==="reveal")return <section className="grid gap-2"><strong>{own?"Deine neue Fotoreihe":"Eine mögliche neue Fotoreihe"}</strong>
    {renderLine({names:result.order,bottom:task.frontAtBottom})}<p>{target} stand zuerst auf Platz {task.place}. Jetzt steht {target} auf Platz {result.place}. Anzahl der Kinder dahinter: {result.behind}.</p></section>;
  const numberField=(label:string,value:string,set:(s:string)=>void)=><label className="flex items-center justify-between">{label}<input inputMode="numeric" aria-label={label} disabled={locked} value={value}
    onChange={e=>set(e.target.value)} className="ml-1 w-16 rounded border p-1"/></label>;
  return <section className="grid gap-3">{stage===0?<><p>Tippe auf das Kind an <b>Platz {task.place}</b>. Beginne vorne beim Stern.</p>
    {renderLine({names:task.line,bottom:task.frontAtBottom,selected:picked,onPick:name=>{if(!locked)setPicked(name);}})}
    {numberField("Wie viele Kinder stehen davor?",before,setBefore)}</>:stage===1?<><strong>{target} steht auf Platz {task.place}.</strong>
    <p>{task.newcomer} kommt zum Foto. Wähle eine Lücke <b>{task.side} {task.pivot}</b>.</p>{renderLine({names:task.line,bottom:task.frontAtBottom})}
    <label>Lücke für {task.newcomer}<select aria-label="Lücke wählen" value={gap??""} disabled={locked} className="ml-2 rounded border p-2" onChange={e=>setGap(e.target.value===""?null:Number(e.target.value))}>
      <option value="">Bitte wählen</option>{task.line.map((name,i)=><option key={name} value={i}>Direkt vor {name}</option>)}<option value={task.line.length}>Ganz hinten</option></select></label></>:
    <><p>{task.newcomer} steht jetzt in der Lücke, die du gewählt hast.{task.leaving?" "+task.leaving+" verlässt danach die Reihe, um das Foto zu machen.":""} So stehen die Kinder jetzt:</p>{renderLine({names:result.order,bottom:task.frontAtBottom})}
      {numberField("Auf welchem Platz steht "+target+" jetzt?",place,setPlace)}{numberField("Wie viele Kinder stehen jetzt dahinter?",behind,setBehind)}</>}
    <Button disabled={locked||(stage===0?(!picked||!before):stage===1?gap===null:!place||!behind)} onClick={confirm}>{["Platz prüfen","Lücke bestätigen","Neue Reihe prüfen"][stage]}</Button></section>;
}
