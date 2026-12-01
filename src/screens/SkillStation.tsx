import Link from "next/link";
import {useState} from "react";
import {LAB_TOPICS} from "@/game/lab";
import {LAB_TOPIC_IDS} from "@/game/schoolSelection";
import {type SaveState,useSave} from "@/game/state";
import {pathMatch} from "@/game/skillStation";
import {topicHref} from "@/game/topicLink";
import type {Grade} from "@/game/worlds";

export const coverageHref="/labor/thema/?uebersicht=1";

export function SkillStation({skill}:{skill:string}){
  const save=useSave();
  if(!save?.profile)return null;
  const here=pathMatch(skill,save.grade,save);
  const other=here?null:pathMatch(skill,save.grade===2?3:2);
  return <section className="rounded-xl bg-white px-3 py-2">
    <h2 className="font-bold">Wo übe ich das im Lernpfad?</h2>
    {here?<><p>Klasse {here.grade} · {here.world} · {here.station}</p>
      {here.href?<Link className="inline-flex min-h-11 items-center underline" href={here.href}>
        {here.done?"Pfadlektion wiederholen":"Zur offenen Pfadlektion"}</Link>:<p>Diese Station kommt später auf deinem Pfad.</p>}</>:
      other?<p>Diese Fertigkeit übst du im Lernpfad der Klasse {other.grade} in „{other.station}“. Im Labor kannst du sie jetzt ausprobieren.</p>:
        <p>Dieses Thema findest du als freie Übung im Labor.</p>}
  </section>;
}

export function Coverage({save}:{save:SaveState}){
  const [grade,setGrade]=useState<Grade>(save.grade);
  const [filter,setFilter]=useState<"all"|"path"|"extra">("all");
  const rows=LAB_TOPIC_IDS.map(id=>({id,title:LAB_TOPICS[id].title,station:pathMatch(LAB_TOPICS[id].skillId,grade,save)}));
  const included=rows.filter(row=>row.station).length;
  const shown=rows.filter(row=>filter==="all"||(filter==="path")===!!row.station)
    .sort((a,b)=>a.title.localeCompare(b.title,"de"));
  return <main className="mx-auto grid min-h-dvh max-w-xl content-start gap-3 bg-mist p-5">
    <Link href="/labor/" className="min-h-11 py-2 underline">← Zum Mathe-Labor</Link>
    <h1 className="font-display text-3xl">Labor und Lernpfad</h1>
    <label className="grid gap-1 font-bold">Welche Klasse möchtest du ansehen?
      <select value={grade} onChange={event=>setGrade(Number(event.target.value) as Grade)} className="min-h-11 rounded-xl border bg-white px-2">
        <option value="2">Klasse 2</option><option value="3">Klasse 3</option>
      </select></label>
    <p>{included} von {rows.length} Labor-Einzelthemen üben eine Fertigkeit aus dem Lernpfad der Klasse {grade}.</p>
    <div role="group" aria-label="Themen filtern" className="flex flex-wrap gap-2">
      {([["all","Alle"],["path","Mit Pfadstation"],["extra","Weitere Laborthemen"]] as const).map(([id,label])=><button type="button" key={id}
        aria-pressed={filter===id} className={"min-h-11 rounded-xl border px-3 "+(filter===id?"bg-grape-light":"bg-white")} onClick={()=>setFilter(id)}>{label}</button>)}
    </div>
    <p role="status">{shown.length} {shown.length===1?"Thema":"Themen"} in der Liste</p>
    <ul className="grid gap-2">{shown.map(row=><li key={row.id} className="rounded-xl bg-white px-3 py-2">
      <Link href={topicHref(row.id)} className="inline-flex min-h-11 items-center font-bold underline">{row.title}</Link>
      {row.station?<p>{row.station.world} · {row.station.station}</p>:<p>Ergänzung zum Pfad der Klasse {grade}</p>}
    </li>)}</ul>
  </main>;
}
