import {useState} from "react";
import {detourIssue,firstWalkIssue,kmAndM,walkParts} from "@/game/kilometreWalk";
import type {WalkTask} from "@/game/types";
import {Button} from "@/ui/Button";
import type {FormatProps} from "./formats";

function MapSketch({places,detour,leg,marked}:{places:string[];detour:boolean;leg:0|1;marked:number|null}){
  const [a,b,c,d]=places;
  return <figure className="rounded-2xl bg-sky-light p-2 text-center">
    <figcaption className="font-bold">Wegskizze</figcaption>
    <svg viewBox={detour?"0 0 320 115":"0 0 320 50"} className="mx-auto w-full max-w-md" role="img"
      aria-label={`Erster Weg: ${a}, ${b}, ${c}.`+(detour?` Der neue Abschnitt führt von ${places[leg]} über ${d} nach ${places[leg+1]}.`:"")}>
      {[[26,136],[136,294]].map(([x,y],i)=><path key={x} d={`M${x} 32H${y}`} stroke={marked===i?"#A23915":"#344963"} strokeWidth="5" strokeDasharray={marked===i?"8 4":undefined}/>)}
      {detour&&<path d={leg===0?"M26 32 81 82 136 32":"M136 32 215 82 294 32"} fill="none" stroke="#246B47" strokeWidth="5"/>}
      {[[26,32],[136,32],[294,32],...(detour?[[leg===0?81:215,82]]:[])].map(([x,y],i)=><g key={i}>
        <circle cx={x} cy={y} r="7" fill="white" stroke="#344963" strokeWidth="3"/>
        <text x={i===0?3:i===2?317:x} y={i===3?104:16} textAnchor={i===0?"start":i===2?"end":"middle"} fontSize="13" fill="#192545">{places[i]}</text>
      </g>)}
    </svg>
  </figure>;
}

export function KilometreWalk({task,status,onAnswer}:FormatProps<WalkTask>){
  const [fields,setFields]=useState(["","",""]);
  const [change,setChange]=useState(false);
  const [replaced,setReplaced]=useState<number|null>(null);
  const [missing,setMissing]=useState("");
  const done=status==="right"||status==="reveal",locked=status!=="ask";
  const parts=walkParts(task);
  const [a,b,c,d]=task.places;
  const newRoute=task.detourLeg===0?[a,d,b,c]:[a,b,d,c];
  const newLengths=task.detourLeg===0?[task.detourFirst,parts.missing,parts.kept]:[parts.kept,task.detourFirst,parts.missing];
  const boundary=Math.floor(task.startPost/1000+1)*1000;
  const labels=[`${a} → ${b} in Metern`,"Ganze Kilometer bis zum Ziel","Übrige Meter bis zum Ziel"];
  function check(){
    if(locked)return;
    if(!change){
      const issue=firstWalkIssue(task,fields[0],fields[1],fields[2]);
      if(issue)onAnswer(false,issue);
      else setChange(true);
    }else if(replaced!==null){
      const issue=detourIssue(task,replaced,missing);onAnswer(!issue,issue??undefined);
    }
  }
  return <section className="grid gap-3">
    <MapSketch places={task.places} detour={change||done} leg={task.detourLeg} marked={done?task.detourLeg:replaced}/>
    <div className="grid grid-cols-2 gap-2">{[a,b].map((place,i)=><div key={place} className="rounded-xl border bg-white p-2">
      <strong>Pfosten · {place}</strong><p>{kmAndM(i===0?task.startPost:task.middlePost)}</p>
    </div>)}</div>
    {!change&&!done?<><p>Beide Pfosten zählen vom selben Anfang. Für {b} → {c} kommen noch <strong>{task.oldLast} m</strong> dazu.</p>
      <details className="rounded-lg bg-grape-light p-2"><summary className="cursor-pointer">Über den vollen Kilometer rechnen</summary>
        <p>Vom ersten Pfosten bis {kmAndM(boundary)} fehlen {boundary-task.startPost} m. Wie weit ist es von dort bis zum zweiten Pfosten?</p>
      </details>
      {labels.map((label,i)=><label key={label} className="flex items-center justify-between gap-2">{label}
        <input aria-label={label} inputMode="numeric" disabled={locked} value={fields[i]} className="w-20 rounded border p-2"
          onChange={event=>setFields(fields.map((old,j)=>j===i?event.target.value:old))}/></label>)}
    </>:<>
      <p className="rounded-xl bg-leaf-light p-3">Erster Plan: {parts.first} m + {task.oldLast} m = {kmAndM(parts.direct)}.</p>
      <p>Die neue Route verläuft so: {newRoute.join(" → ")}. Für {task.places[task.detourLeg]} → {d} sind es {task.detourFirst} m.
        {" "}Mit dem Messrad messt ihr die ganze neue Route. Sie ist <strong>{kmAndM(task.measured)}</strong> lang.</p>
      {!done?<><fieldset><legend>Welcher alte Abschnitt wird durch die Umleitung ersetzt?</legend>
        {[[a,b],[b,c]].map(([from,to],i)=><button type="button" key={from} disabled={locked} aria-pressed={replaced===i}
          className={"mr-2 min-h-11 rounded-lg border px-3 "+(replaced===i?"bg-grape-light":"bg-white")}
          onClick={()=>setReplaced(i)}>{from} → {to}</button>)}</fieldset>
        <label>Wie lang ist das Teilstück {d} → {task.places[task.detourLeg+1]}?
          <input aria-label="Fehlendes Teilstück in Metern" inputMode="numeric" value={missing} disabled={locked}
            className="ml-2 w-20 rounded border p-2" onChange={event=>setMissing(event.target.value)}/> m</label>
      </>:<p><strong>Der neue Weg:</strong> {newLengths.map(n=>n+" m").join(" + ")} = {kmAndM(task.measured)}.
        {" "}Das sind {task.measured-parts.direct} m mehr als im ersten Plan.</p>}
    </>}
    {!done&&<Button disabled={locked||(change?replaced===null||!missing:fields.some(v=>!v))} onClick={check}>
      {change?"Umleitung prüfen":"Ersten Weg prüfen"}</Button>}
  </section>;
}
