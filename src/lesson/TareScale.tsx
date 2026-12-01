import {useState} from "react";
import {bowlNames,scaleReading,secondWeighing,tareSteps} from "@/game/tareScale";
import type {TareTask} from "@/game/types";
import {Button} from "@/ui/Button";
import type {FormatProps} from "./formats";

function Scale({grams,tared}:{grams:number;tared:boolean}){
  return <figure className="mx-auto w-full max-w-xs rounded-3xl border-4 border-ink/60 bg-sky-light p-3 text-center">
    <figcaption className="font-bold">Küchenwaage {tared?"· Tara an":"· ohne Tara"}</figcaption>
    <output aria-live="polite" aria-label="Waagenanzeige" className="mt-1 block rounded-xl bg-ink px-4 py-2 font-mono text-3xl font-bold text-white">{grams} g</output>
  </figure>;
}
const small="min-h-11 rounded-xl border-2 bg-white px-3 disabled:opacity-40";
export function TareScale({task,status,onAnswer}:FormatProps<TareTask>){
  const [picked,setPicked]=useState<0|1|null>(null);
  const [tared,setTared]=useState(false);
  const [scoops,setScoops]=useState<number[]>([]);
  const [gross,setGross]=useState("");
  const [transfer,setTransfer]=useState(false);
  const [net,setNet]=useState("");
  const [compare,setCompare]=useState<number|null>(null);
  const locked=status!=="ask";
  const finished=status==="right"||status==="reveal";
  const i=picked??0,empty=task.bowls[i];
  const contents=scoops.reduce((a,b)=>a+b,0);
  const second=secondWeighing(task,i);
  function check(){
    if(locked||picked===null)return;
    if(!transfer){
      if(contents!==task.portion)onAnswer(false,contents<task.portion?
        (tared?"Auf der Anzeige fehlen noch Gramm bis zur Rezeptmenge.":"Ziehe das Leergewicht von der Anzeige ab. Es fehlen noch Zutaten."):
        "Du hast die Rezeptmenge überschritten. Nimm die letzte Portion zurück und wähle einen kleineren Löffel.");
      else if(!/^\d+$/.test(gross)||Number(gross)!==empty+task.portion)onAnswer(false,"Ohne Tara wiegst du beides zusammen. Addiere das Leergewicht und deine Zutaten.");
      else setTransfer(true);
    }else if(!/^\d+$/.test(net)||Number(net)!==second.contents)onAnswer(false,"Die zweite Waage zeigt das Gesamtgewicht. Ziehe das Leergewicht dieser zweiten Schüssel ab.");
    else if(compare!==second.comparison)onAnswer(false,"Vergleiche nur die Zutaten in Gramm. Die leeren Schüsseln wiegen unterschiedlich viel.");
    else onAnswer(true);
  }
  const changed=transfer||finished;
  return <section className="grid gap-3">
    {picked===null&&!finished?<fieldset disabled={locked}><legend className="font-bold">Wähle deine Schüssel für {task.ingredient}.</legend>
      <div className="flex flex-wrap gap-2">{([0,1] as const).map(index=><button type="button" className={small} key={index} onClick={()=>setPicked(index)}>{index===0?"Kleine":"Große"} Schüssel wählen</button>)}</div></fieldset>:<>
      <p className="rounded-xl bg-sky-light p-2">Für deine Portion brauchst du <b>{task.portion} g {task.ingredient}</b>. Du verwendest {bowlNames[i]}. Leer wiegt sie {empty} g.</p>
      {!changed?<>
        <Scale grams={scaleReading(empty,contents,tared)} tared={tared}/>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={small} disabled={locked||scoops.length>0} onClick={()=>{setPicked(null);setTared(false);setGross("");}}>Andere Schüssel wählen</button>
          <button type="button" className={small} disabled={locked||scoops.length>0||tared} onClick={()=>setTared(true)}>Leere Schüssel tarieren</button>
        </div>
        <p>Du kannst die leere Schüssel mit der Tarataste auf 0 setzen oder ihr Gewicht selbst herausrechnen. Fülle deine Portion ein.</p>
        <div className="flex flex-wrap gap-2">{tareSteps(task.level).map(step=><button type="button" className={small} key={step} disabled={locked||empty+contents+step>1000}
          onClick={()=>setScoops([...scoops,step])}>{step} g dazu</button>)}
          <button type="button" className={small} disabled={locked||!scoops.length} onClick={()=>setScoops(scoops.slice(0,-1))}>Letzte Portion zurück</button>
        </div>
        <label>Was wiegen deine fertige Portion und die Schüssel zusammen?
          <input disabled={locked} aria-label="Gesamtgewicht in Gramm" className="ml-1 w-20 rounded-lg border p-2" value={gross} inputMode="numeric" onChange={e=>setGross(e.target.value)}/> g</label>
      </>:<>
        <p>Mit der Rezeptmenge wiegt diese Schüssel {empty} g + {task.portion} g = <b>{empty+task.portion} g</b>.</p>
        <h3 className="font-bold">Jetzt steht die andere Schüssel auf einer Waage ohne Tara.</h3>
        <p>Das Leergewicht auf ihrem Etikett ist {task.bowls[second.other]} g. Die Anzeige zeigt Schüssel und {task.ingredient} zusammen.</p>
        <Scale grams={second.full} tared={false}/>
        {finished?<p>In der zweiten Schüssel sind {second.full} g − {task.bowls[second.other]} g = {second.contents} g {task.ingredient}.
          {second.comparison===0?" Beide Portionen sind gleich schwer.":second.comparison>0?" Die zweite Portion ist schwerer.":" Deine erste Portion ist schwerer."}</p>:<>
          <label>Wie schwer sind die Zutaten in der zweiten Schüssel?
            <input disabled={locked} aria-label="Zweite Portion in Gramm" className="ml-1 w-20 rounded-lg border p-2" value={net} inputMode="numeric" onChange={e=>setNet(e.target.value)}/> g</label>
          <fieldset disabled={locked}><legend className="font-bold">Welche Portion ist schwerer?</legend>
            <div className="flex flex-wrap gap-1">{["Meine erste","Beide gleich schwer","Die zweite"].map((label,index)=><button type="button" key={label} aria-pressed={compare===index-1}
              className={"min-h-11 rounded-xl border px-2 "+(compare===index-1?"bg-sun-light":"bg-white")} onClick={()=>setCompare(index-1)}>{label}</button>)}</div>
          </fieldset></>}
      </>}
      {!finished&&<Button disabled={locked||(transfer?!net||compare===null:!scoops.length||!gross)} onClick={check}>{transfer?"Portionen vergleichen":"Meine Portion prüfen"}</Button>}
    </>}
  </section>;
}
