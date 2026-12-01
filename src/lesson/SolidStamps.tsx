import {useState} from "react";
import {bodiesIssue,evidence,models,possibleBodies,proofIssue,stampName,type Stamp} from "@/game/solidStamps";
import type {SolidId,StampTask} from "@/game/types";
import {SolidArt} from "@/ui/Shapes";
import {Button} from "@/ui/Button";
import type {FormatProps} from "./formats";

function Mark({stamp}:{stamp:Stamp}){
  return <span className="inline-flex items-center gap-2"><svg width="32" height="28" viewBox="0 0 32 28" aria-hidden="true" fill="#60428b">
    {stamp==="circle"?<circle cx="16" cy="14" r="11"/>:stamp==="triangle"?<path d="M16 2 30 25H2Z"/>:
    stamp==="none"?<path d="M4 23 28 5" stroke="#64748b" strokeWidth="2"/>:<rect x={stamp==="square"?5:1} y={stamp==="square"?3:7} width={stamp==="square"?22:30} height={stamp==="square"?22:14}/>}
  </svg>{stampName[stamp]}</span>;
}
export function SolidStamps({task,status,onAnswer}:FormatProps<StampTask>){
  const [marked,setMarked]=useState<SolidId[]>([]),[second,setSecond]=useState(false);
  const [body,setBody]=useState<SolidId|null>(null);
  const [prints,setPrints]=useState<Partial<Record<SolidId,number[]>>>({});
  const clue=evidence[task.target],done=status==="right"||status==="reveal",locked=status!=="ask";
  const tray=second?possibleBodies(task):task.tray;
  function check(){
    if(locked)return;
    if(!second){
      const issue=bodiesIssue(task,marked);
      if(issue)onAnswer(false,issue);
      else{setSecond(true);setBody(null);setPrints({});}
    }else if(body!==null){
      const issue=proofIssue(task,body,prints[body]??[]);
      onAnswer(!issue,issue??undefined);
    }
  }
  return <section className="grid gap-3">
    <p>Wir drücken einen festen Körper gerade auf das Papier, ohne ihn zu rollen. Gesucht sind volle Flächenabdrücke.</p>
    <div className="rounded-xl bg-sun-light p-2"><strong>Erster Abdruck: </strong><Mark stamp={clue.stamp}/></div>
    {(second||done)&&<p className="rounded-xl bg-sky-light p-2"><strong>Zweiter Hinweis: </strong>{clue.clue}</p>}
    {done?<><p>{task.solution}</p><ul>{models[task.target].surfaces.map(s=><li key={s.name}>{s.name}: <Mark stamp={s.stamp}/></li>)}</ul></>:<>
      <p>{second?"Welcher Körper passt zu beiden Hinweisen? Wähle ihn und zeige die passenden Proben.":"Welche Körper könnten den ersten Abdruck gemacht haben? Markiere alle. In der Werkstatt kannst du jeden ausprobieren."}</p>
      <div className="grid grid-cols-2 gap-2">{tray.map(id=><div key={id} className="grid content-start gap-1 rounded-xl border bg-white p-2 text-center">
        <span className="mx-auto"><SolidArt solid={id} size={66}/></span><b>{models[id].name}</b>
        {!second&&<button type="button" disabled={locked} aria-label={models[id].name+" markieren"} aria-pressed={marked.includes(id)}
          className={"min-h-11 rounded border p-1 "+(marked.includes(id)?"bg-grape text-white":"bg-white")}
          onClick={()=>setMarked(marked.includes(id)?marked.filter(v=>v!==id):[...marked,id])}>{marked.includes(id)?"Markiert":"Markieren"}</button>}
        <button type="button" disabled={locked} aria-label={models[id].name+" untersuchen"} aria-pressed={body===id}
          className={"min-h-11 rounded border p-1 "+(body===id?"bg-grape-light":"bg-white")} onClick={()=>setBody(id)}>
          {second?"Auswählen und prüfen":"Ausprobieren"}</button>
      </div>)}</div>
      {body!==null&&<fieldset disabled={locked} className="rounded-xl bg-sky-light p-2"><legend className="font-bold">Stempelwerkstatt · {models[body].name}</legend>
        <p>Welche Seite drückst du auf das Papier?</p>
        <div className="flex flex-wrap gap-1">{models[body].surfaces.map((s,i)=><button type="button" key={s.name} className="min-h-11 rounded border bg-white p-2"
          onClick={()=>setPrints({...prints,[body]:[...new Set([...(prints[body]??[]),i])]})}>{s.name} drücken</button>)}</div>
        <ul aria-live="polite">{(prints[body]??[]).map(i=><li key={i}>{models[body].surfaces[i].name}: <Mark stamp={models[body].surfaces[i].stamp}/></li>)}</ul>
      </fieldset>}
      <Button disabled={locked||(second?body===null||!(prints[body]?.length):!marked.length)} onClick={check}>{second?"Körper und Proben prüfen":"Meine Markierungen prüfen"}</Button>
    </>}
  </section>;
}
