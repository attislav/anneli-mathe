import {useState} from "react";
import {getSkill} from "@/game/skills";
import {pathTopics} from "@/game/pathPractice";
import {freshLabMaterial,materialHash} from "@/game/freshLabMaterial";
import {uid} from "@/game/random";
import {setParentRating,type SaveState} from "@/game/state";
import type {ParentRating} from "@/game/parentRatings";
import type {Level,Task} from "@/game/types";
import {TaskView,type Status} from "@/lesson/formats";
import {Button} from "@/ui/Button";

export function ParentSamples({owner,save}:{owner:string;save:SaveState}){
  const [open,setOpen]=useState(false);
  return <section className="rounded-2xl bg-sky-light p-3">
    <button type="button" className="min-h-11 w-full text-left font-display text-xl" aria-expanded={open} onClick={()=>setOpen(!open)}>Aufgaben als Eltern ausprobieren</button>
    {open&&<SamplePicker owner={owner} save={save}/>}
  </section>;
}
function SamplePicker({owner,save}:{owner:string;save:SaveState}){
  const [query,setQuery]=useState("");
  const [skill,setSkill]=useState("");
  const [level,setLevel]=useState<Level>(1);
  const [task,setTask]=useState<Task|null>(null);
  const groups=pathTopics(save.grade,query);
  function generate(){
    if(!skill)return;
    const create=():Task=>({...getSkill(skill).gen({level,avoid:[]}),id:uid(),skillId:skill,level});
    setTask(task?freshLabMaterial(create,materialHash(task)):create());
  }
  return <div className="grid gap-3">
    <p>Hier kannst du eine Aufgabe aus Klasse {save.grade} selbst lösen. Der Lernbericht von {save.profile?.name} zählt nur die Übungen des Kindes.</p>
    <label className="grid gap-1">Thema suchen
      <input type="search" className="min-h-11 rounded-xl border bg-white px-2" value={query} onChange={e=>{setQuery(e.target.value);setSkill("");setTask(null);}}/></label>
    {groups.length?<label className="grid gap-1">Thema für die Vorschau
      <select className="min-h-11 w-full rounded-xl border bg-white p-2" value={skill} onChange={e=>{setSkill(e.target.value);setTask(null);}}>
        <option value="">Bitte wählen</option>{groups.map(g=><optgroup key={g.world} label={g.name}>{g.topics.map(t=><option key={t.id} value={t.id}>{t.title}</option>)}</optgroup>)}</select></label>:
      <p role="status">Für dieses Suchwort gibt es kein Thema.</p>}
    {skill&&<>
      <label className="grid gap-1">Beispielstufe
        <select className="min-h-11 rounded-xl border bg-white p-2" value={level} onChange={e=>{setLevel(Number(e.target.value) as Level);setTask(null);}}>
          {[1,2,3,4,5].map(n=><option key={n} value={n}>{n}</option>)}</select></label>
      <Button tone="white" onClick={generate}>{task?"Neues Beispiel auf dieser Stufe":"Beispielaufgabe öffnen"}</Button>
      {task&&<ParentExample key={task.id} task={task}/>}
      <label className="grid gap-1 font-bold">Familieneinschätzung für „{getSkill(skill).title}“
        <select className="min-h-11 rounded-xl border bg-white p-2" value={save.parentRatings[skill]??"unknown"}
          onChange={e=>setParentRating(owner,skill,e.target.value as ParentRating|"unknown",save.grade)}>
          <option value="unknown">Weiß ich noch nicht</option><option value="familiar">Ist vertraut</option><option value="practice">Möchte ich üben</option></select></label>
    </>}
  </div>;
}

export function ParentExample({task}:{task:Task}){
  const [status,setStatus]=useState<Status>("ask");
  const [hint,setHint]=useState("");
  const [attempt,setAttempt]=useState(0);
  return <section className="grid gap-2 rounded-xl bg-white p-3">
    <h3 className="font-display text-xl">{task.question}</h3>
    <TaskView key={(task.format==="input"||task.format==="wall")?task.id+"-"+attempt:task.id} allowStrategySave={false} task={task} status={status}
      onAnswer={(ok,help)=>{if(status==="ask"){setStatus(ok?"right":"wrong");setHint(help??task.hint);}}}/>
    {status==="wrong"&&<><p role="status">{hint}</p><Button tone="white" onClick={()=>{setStatus("ask");setAttempt(attempt+1);}}>Noch einmal ausprobieren</Button></>}
    {status==="right"&&<p role="status">Richtig gelöst.</p>}
    {status==="reveal"?<p role="status">{task.solution}</p>:<button type="button" className="min-h-11 justify-self-start underline" onClick={()=>setStatus("reveal")}>Lösungsweg ansehen</button>}
  </section>;
}
