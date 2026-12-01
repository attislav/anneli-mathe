import { useState } from "react";
import Link from "next/link";
import { pathSkillHref, pathTopics } from "@/game/pathPractice";
import type { Grade } from "@/game/worlds";
import {coverageHref} from "./SkillStation";

export function PathTopics({grade,initialQuery=""}:{grade:Grade;initialQuery?:string}) {
  const [query,setQuery]=useState(initialQuery);
  const groups=pathTopics(grade,query);
  const count=groups.reduce((total,g)=>total+g.topics.length,0);
  return <main className="mx-auto grid min-h-dvh max-w-xl content-start gap-4 bg-mist p-5">
    <Link href="/" className="min-h-11 justify-self-start py-2 underline">← Zum Lernpfad</Link>
    <h1 className="font-display text-3xl">Thema frei üben · Klasse {grade}</h1>
    <p>Hier kannst du auch spätere Pfadthemen ausprobieren. Deine Versuche stehen im Lernbericht. Sterne sammelst du in den Pfadlektionen.</p>
    <Link className="min-h-11 py-2 underline" href={coverageHref}>Welche Laborthemen gibt es im Lernpfad?</Link>
    <label className="grid gap-1 font-bold">Was möchtest du üben?
      <input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Thema oder Welt suchen"
        className="min-h-12 rounded-lg border-2 bg-white px-3"/>
    </label>
    <p role="status">{groups.length===0?"Kein passendes Thema gefunden. Probiere einen kürzeren Suchbegriff.":
      query.trim()?(count===1?"1 passendes Thema":`${count} passende Themen`):""}</p>
    {groups.map(group=>{
      const links=<ul className="grid gap-1">{group.topics.map(topic=><li key={topic.id}>
        <Link className="block min-h-11 rounded-xl bg-sky-light px-3 py-2 font-bold" href={pathSkillHref(topic.id)}>{topic.title}</Link>
      </li>)}</ul>;
      return query.trim() || grade===3 ? <section key={group.world} className="rounded-xl bg-white p-3">
        <h2 className="mb-2 font-display text-xl">{group.name}</h2>{links}</section>
        : <details key={group.world} className="rounded-xl bg-white p-3"><summary className="min-h-11 cursor-pointer py-2 font-bold">
          {group.name} · {group.topics.length} Themen</summary>{links}</details>;
    })}
  </main>;
}
