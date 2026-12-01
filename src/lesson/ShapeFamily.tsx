import {useState} from "react";
import {cardName,familyNames,shapeFacts,shapeIssue,type FamilyName} from "@/game/shapeFamily";
import type {Point} from "@/game/foldCorner";
import type {ShapeFamilyTask} from "@/game/types";
import {Button} from "@/ui/Button";
import type {FormatProps} from "./formats";

function Figure({points,index}:{points:Point[];index:number}){
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
  const margin=6;
  const facts=shapeFacts(points);
  return <figure className="rounded-2xl bg-sky-light p-2 text-center">
    <figcaption className="font-bold">Karte {cardName(index)}</figcaption>
    <svg role="img" aria-label={"Viereck "+cardName(index)+". Unter Eigenschaften prüfen findest du die Merkmale."} className="mx-auto h-24 w-full"
      viewBox={[Math.min(...xs)-margin,Math.min(...ys)-margin,Math.max(...xs)-Math.min(...xs)+2*margin,Math.max(...ys)-Math.min(...ys)+2*margin].join(" ")}>
      <polygon points={points.map(p=>p.join(",")).join(" ")} fill="#c6def8" stroke="#15486c" strokeWidth="2" vectorEffect="non-scaling-stroke"/>
    </svg>
    <details className="text-sm"><summary className="cursor-pointer">Eigenschaften prüfen</summary>
      <p>Rechte Winkel: {facts.right} von 4. {facts.equal?"Alle vier Seiten sind gleich lang.":"Die Seiten sind unterschiedlich lang."}</p>
    </details>
  </figure>;
}

export function ShapeFamily({task,status,onAnswer}:FormatProps<ShapeFamilyTask>){
  const [choices,setChoices]=useState<(FamilyName|null)[]>(()=>task.figures.map(()=>null));
  const [proof,setProof]=useState(false);
  const [selected,setSelected]=useState<number|null>(null);
  const [reason,setReason]=useState<number|null>(null);
  const reasons=["Vier rechte Winkel, aber unterschiedlich lange Seiten.","Vier gleich lange Seiten allein reichen immer.","Eine Ecke ist kein rechter Winkel."];
  const done=status==="right"||status==="reveal",locked=status!=="ask";
  function check(){
    if(locked)return;
    if(!proof){
      for(const [i,points] of task.figures.entries()){
        const choice=choices[i];if(!choice)return;
        const issue=shapeIssue(points,choice);
        if(issue){onAnswer(false,"Schau auf Karte "+cardName(i)+". "+issue);return;}
      }
      setProof(true);
    }else if(selected!==null&&reason!==null){
      const family=shapeFacts(task.figures[selected]).family;
      onAnswer(family==="rectangle"&&reason===0,family==="rectangle"&&reason!==0?"Deine Karte passt. Welche ihrer Eigenschaften macht sie zu einem Rechteck und schließt ein Quadrat aus?":family==="square"?"Ein Quadrat erfüllt beide Regeln. Suche ein Rechteck mit unterschiedlich langen Seiten.":family==="other"?"Dein Gegenbeispiel muss selbst ein Rechteck sein. Prüfe seine Winkel.":undefined);
    }
  }
  return <section className="grid gap-3">
    <p>Rechtecke haben vier rechte Winkel. Quadrate sind besondere Rechtecke: Bei ihnen sind auch alle vier Seiten gleich lang.</p>
    <div className="grid grid-cols-2 gap-2">{task.figures.map((points,i)=><div key={i} className="min-w-0">
      <Figure points={points} index={i}/>
      {!proof&&!done?<fieldset disabled={locked} className="grid gap-1"><legend className="sr-only">Familie von Karte {cardName(i)}</legend>
        {(Object.keys(familyNames) as FamilyName[]).map(name=><button type="button" key={name}
          aria-label={cardName(i)+": "+familyNames[name]} aria-pressed={choices[i]===name}
          className={"rounded-xl border px-1 py-2 text-sm "+(choices[i]===name?"bg-grape text-white":"bg-white")}
          onClick={()=>setChoices(choices.map((choice,j)=>i===j?name:choice))}>{familyNames[name]}</button>)}
      </fieldset>:done?<p className="text-center text-sm font-bold">{familyNames[shapeFacts(points).family]}</p>:null}
    </div>)}</div>
    {(proof||done)&&<fieldset disabled={locked}><legend className="font-bold">Mika sagt: „Jedes Rechteck ist ein Quadrat.“ Welche Karte zeigt, dass das manchmal falsch ist?</legend>
      <div className="flex flex-wrap gap-2">{task.figures.map((_,i)=><button type="button" key={i} aria-pressed={selected===i}
        className={"rounded-xl border p-2 "+(selected===i?"bg-grape text-white":"bg-white")} onClick={()=>setSelected(i)}>Karte {cardName(i)} wählen</button>)}</div>
      <p className="mt-2 font-bold">Was zeigt deine Karte?</p><div className="grid gap-1">{task.reasonOrder.map(r=><button type="button" key={r} aria-pressed={reason===r} className={"rounded-xl border p-2 "+(reason===r?"bg-grape text-white":"bg-white")} onClick={()=>setReason(r)}>{reasons[r]}</button>)}</div>
    </fieldset>}
    {done?<p role="status">{status==="right"&&selected!==null?"Deine Karte "+cardName(selected)+" zeigt es. ":""}{task.solution}</p>:
      <Button disabled={locked||(proof?(selected===null||reason===null):choices.includes(null))} onClick={check}>{proof?"Gegenbeispiel prüfen":"Familien prüfen"}</Button>}
  </section>;
}
