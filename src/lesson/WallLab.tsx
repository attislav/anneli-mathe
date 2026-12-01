import {useState} from "react";
import {affectedMiddle,brickNames,changeBrick,deltaText,wallRows,type BaseRow} from "@/game/wallLab";
import type {WallLabTask} from "@/game/types";
import {Button} from "@/ui/Button";
import type {FormatProps} from "./formats";

function Wall({base,name}:{base:BaseRow;name:string}){
  const {middle,top}=wallRows(base);
  return <figure className="rounded-xl bg-sky-light p-2 text-center"><figcaption className="font-bold">{name}</figcaption>
    <div role="img" aria-label={`Grundsteine ${base.join(", ")}. Mittlere Reihe ${middle.join(" und ")}. Spitze ${top}.`}>
      {[[top],middle,base].map((row,i)=><div key={i} aria-hidden="true" className="flex justify-center">
        {row.map((n,j)=><span key={j} className="min-w-14 rounded border-2 border-ink/60 bg-white p-2 font-bold">{n}</span>)}</div>)}
    </div></figure>;
}
const switchValue=(selected:number[],i:number)=>selected.includes(i)?selected.filter(x=>x!==i):[...selected,i];

export function WallLab({task,status,onAnswer}:FormatProps<WallLabTask>){
  const [place,setPlace]=useState<0|1|2>(1);
  const [delta,setDelta]=useState(task.deltas.includes(1)?1:task.deltas[0]);
  const [sides,setSides]=useState<number[]>([]);
  const [entry,setEntry]=useState("");
  const [transfer,setTransfer]=useState(false);
  const [marked,setMarked]=useState<number[]>([]);
  const locked=status!=="ask";
  const finished=status==="right"||status==="reveal";
  const changed=changeBrick(task.base,{place,delta});
  const predicted=wallRows(changed).top;
  const affected=affectedMiddle(place);
  const fits=task.cards.map(card=>wallRows(changeBrick(task.transfer,card)).top===task.target);
  const cardName=(i:number)=>`Grundstein ${brickNames[task.cards[i].place]}: ${deltaText(task.cards[i].delta)}`;
  function check(){
    if(locked)return;
    if(!transfer){
      if(affected.some((yes,i)=>sides.includes(i)!==yes))onAnswer(false,"Verfolge deinen geänderten Grundstein. In welche Summen der mittleren Reihe geht er ein?");
      else if(!/^\d+$/.test(entry)||Number(entry)!==predicted)onAnswer(false,"Rechne erst die beiden mittleren Steine aus. Wie groß ist ihre Summe jetzt?");
      else setTransfer(true);
    }else{
      const wrong=marked.find(i=>!fits[i]);
      if(wrong!==undefined)onAnswer(false,`Probiere „${cardName(wrong)}“ an der Ausgangsmauer. Reicht die Änderung genau bis zur Zielspitze?`);
      else if(fits.some((ok,i)=>ok&&!marked.includes(i)))onAnswer(false,"Es passt noch eine weitere Baukarte. Probiere die übrigen einzeln an der neuen Mauer aus.");
      else onAnswer(true);
    }
  }
  return <section className="grid gap-3">
    {transfer||finished?<details className="rounded-xl border p-2" open={finished||undefined}><summary className="min-h-11 cursor-pointer py-2 font-bold">Mein erster Umbau</summary>
      <p>Deine Änderung {brickNames[place]} war {deltaText(delta)}. Die Spitze verändert sich von {wallRows(task.base).top} auf {predicted}.</p>
      <Wall base={changed} name="Meine umgebaute Mauer"/></details>:<>
      <Wall base={task.base} name="Meine Ausgangsmauer"/>
      <p>Jeder Stein ist die Summe der beiden Steine darunter. Wähle, wie du einen Grundstein ändern willst.</p>
      <fieldset disabled={locked} className="flex flex-wrap gap-2"><legend className="font-bold">Welcher Grundstein?</legend>
        {([0,1,2] as const).map(i=><button type="button" aria-pressed={i===place} key={i} className={"min-h-11 rounded-xl border px-3 "+(i===place?"bg-sun-light":"bg-white")}
          onClick={()=>setPlace(i)}>{brickNames[i]} · {task.base[i]}</button>)}</fieldset>
      <label>Änderung <select className="min-h-11 rounded-lg border p-2" value={delta} disabled={locked} onChange={e=>setDelta(Number(e.target.value))}>
        {task.deltas.map(d=><option key={d} value={d}>{deltaText(d)}</option>)}</select></label>
      <p>Der Grundstein {brickNames[place]} wird von {task.base[place]} zu {changed[place]}.</p>
      <fieldset disabled={locked}><legend className="font-bold">Welche Steine in der Reihe darüber ändern sich?</legend>
        {["Linker Stein","Rechter Stein"].map((name,i)=><label className="inline-flex min-h-11 items-center gap-1 pr-3" key={name}>
          <input type="checkbox" checked={sides.includes(i)} onChange={()=>setSides(switchValue(sides,i))}/>{name}</label>)}</fieldset>
      <label>Welche Zahl steht danach oben? <input aria-label="Neue Spitze" inputMode="numeric" disabled={locked} className="w-16 rounded-lg border p-2" value={entry} onChange={e=>setEntry(e.target.value)}/></label>
    </>}
    {(transfer||finished)&&<>
      <Wall base={task.transfer} name="Eine neue Ausgangsmauer"/>
      <p>Die neue Spitze soll <b>{task.target}</b> zeigen. Welche Baukarten schaffen das? Jede Karte verändert die Ausgangsmauer für sich allein.</p>
      <fieldset disabled={locked} className="grid gap-1"><legend className="font-bold">{finished?"Passende Baukarten":"Markiere alle passenden Baukarten"}</legend>
        {task.cards.map((_,i)=><label key={i} className="flex min-h-11 items-center gap-2 rounded-xl border bg-white px-2">
          <input type="checkbox" checked={finished?fits[i]:marked.includes(i)} onChange={()=>setMarked(switchValue(marked,i))}/>{cardName(i)}</label>)}</fieldset>
      {finished&&<p>Am Rand verändert sich nur ein mittlerer Stein. Der Grundstein in der Mitte gehört zu beiden Summen.</p>}
    </>}
    {!finished&&<Button disabled={locked||(transfer?!marked.length:!entry||!sides.length)} onClick={check}>{transfer?"Baukarten prüfen":"Umbau prüfen"}</Button>}
  </section>;
}
