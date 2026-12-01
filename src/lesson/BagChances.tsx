import {useState} from "react";
import {changedBags,chanceIssue,chanceWinner,copyIssue,type Bag} from "@/game/bagChances";
import type {BagChanceTask} from "@/game/types";
import {Button} from "@/ui/Button";
import type {FormatProps} from "./formats";

function BagPicture({bag}:{bag:Bag}){
  return <span className="inline-flex max-w-full flex-wrap gap-0.5 rounded-lg border border-sky-800 bg-white p-1"
    role="img" aria-label={bag.stars+" mit Stern, "+(bag.total-bag.stars)+" mit Kreis"}>
    {Array.from({length:bag.total},(_,i)=><span key={i} aria-hidden="true" className="inline-grid size-5 place-items-center rounded-full bg-sky-light text-sm">{i<bag.stars?"★":"●"}</span>)}
  </span>;
}
const choiceText=["Beutel A","Beutel B","Beide Chancen sind gleich"];
export function BagChances({task,status,onAnswer}:FormatProps<BagChanceTask>){
  const [copies,setCopies]=useState([1,1]),[counts,setCounts]=useState(["",""]);
  const [winner,setWinner]=useState<number|null>(null),[second,setSecond]=useState(false);
  const done=status==="right"||status==="reveal",locked=status!=="ask";
  const updated=changedBags(task),bags=second||done?updated:task.bags;
  const exampleSize=Array.from({length:24},(_,i)=>i+1).find(n=>bags.every(b=>n%b.total===0))!;
  const changed=task.changedBag===0?"A":"B";
  function check(){
    if(locked||winner===null)return;
    const issue=chanceIssue(bags,copies,counts,winner);
    if(issue)onAnswer(false,issue);
    else if(second)onAnswer(true);
    else{setSecond(true);setCounts(["",""]);setWinner(null);}
  }
  return <section className="grid gap-3">
    <p>Du ziehst blind ein Plättchen. Alle Plättchen sind gleich groß, gleich schwer und gleich gut gemischt. Nur ihr Zeichen unterscheidet sich.</p>
    {(second||done)&&<div className="rounded-xl bg-sun-light p-2"><p>Vorher: A hatte {task.bags[0].stars} von {task.bags[0].total} Plättchen mit Stern, B hatte {task.bags[1].stars} von {task.bags[1].total}. Ergebnis: {choiceText[chanceWinner(task.bags)]}.</p>
      <strong>In Beutel {changed} wird ein {task.delta===1?"Kreis-Plättchen durch ein Stern-Plättchen":"Stern-Plättchen durch ein Kreis-Plättchen"} ersetzt.</strong> Was gilt jetzt?</div>}
    <p>{done?"Jeder Rahmen zeigt ein vollständiges Beutelbild nach dem Tausch.":second?"Deine Beutelbilder bleiben liegen. Zähle die Sterne nach dem Tausch neu.":"Jeder Rahmen zeigt ein vollständiges Beutelbild. Vergleiche gleich viele Plättchen. Du kannst dafür ganze Bilder dazulegen."}</p>
    <div className="grid grid-cols-2 gap-2">{bags.map((bag,i)=>{
      const name=i===0?"A":"B";
      const widgets=done&&copyIssue(bags,copies)?exampleSize/bag.total:copies[i];
      return <section key={name} className="grid min-w-0 content-start gap-1 rounded-xl bg-sky-light p-2" aria-label={"Beutelbilder "+name}>
        <h3 className="font-bold">Beutel {name}</h3>
        {Array.from({length:widgets},(_,j)=><BagPicture key={j} bag={bag}/>)}
        {!done&&!second&&<div className="flex flex-wrap gap-1">{[-1,1].map(delta=><button type="button" key={delta}
          disabled={locked||second||copies[i]+delta<1||(copies[i]+delta)*bag.total>24} aria-label={"Beutel "+name+(delta===1?": Bild dazu":": Bild weg")}
          onClick={()=>{setCopies(copies.map((v,j)=>j===i?v+delta:v));setCounts(["",""]);setWinner(null);}}
          className="min-h-11 rounded border bg-white px-2 disabled:opacity-40">{delta===1?"+ Bild":"− Bild"}</button>)}</div>}
        <p>{widgets} {widgets===1?"Bild":"Bilder"} · {widgets*bag.total} Plättchen insgesamt</p>
        {!done&&<label className="grid">Anzahl Sterne
          <input aria-label={"Sterne auf Seite "+name} disabled={locked} inputMode="numeric" className="w-full rounded border p-2" value={counts[i]}
            onChange={e=>setCounts(counts.map((v,j)=>j===i?e.target.value:v))}/></label>}
      </section>;
    })}</div>
    {done?<p role="status">{status==="right"?"Dein Vergleich nach dem Tausch: "+counts.join(" und ")+" Sterne bei gleich vielen Plättchen. ":""}Mögliche Rechnung: {task.solution}</p>:<>
      <fieldset disabled={locked}><legend className="font-bold">Wo ist die Chance auf einen Stern größer?</legend>
        {choiceText.map((text,i)=><button type="button" key={text} aria-pressed={i===winner} onClick={()=>setWinner(i)}
          className={"m-1 rounded-xl border p-2 "+(i===winner?"bg-grape text-white":"bg-white")}>{text}</button>)}</fieldset>
      <Button disabled={locked||counts.some(v=>!v)||winner===null} onClick={check}>{second?"Tausch prüfen":"Vergleich prüfen"}</Button>
    </>}
  </section>;
}
