"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ChevronDown, ChevronRight, Search, X } from "lucide-react";
import { exerciseCatalog, filters, type Filter } from "@/game/exerciseCatalog";
import { noCarrySkill } from "@/game/withoutCarry";
import { pathSkillHref } from "@/game/pathPractice";
import { BottomNav } from "@/ui/chrome";

const colors = ["bg-grape-light text-grape-dark", "bg-sky-light text-ink", "bg-leaf-light text-ink", "bg-sun-light text-ink"];

export function PathTopics() {
  const [query,setQuery] = useState("");
  const [filter,setFilter] = useState<Filter>("Alle");
  const groups = exerciseCatalog(query,filter);
  const count = groups.reduce((sum,group)=>sum+group.entries.length,0);
  const searching = Boolean(query.trim());
  return <main className="mx-auto min-h-dvh max-w-xl bg-mist px-4 pb-28 pt-3">
    <Link href="/" className="inline-flex min-h-11 items-center gap-2 text-ink-soft">
      <ArrowLeft size={18} aria-hidden/> Zum Lernpfad
    </Link>
    <h1 className="mt-1 font-display text-4xl font-semibold">Alle Übungen</h1>
    <p className="mt-1 text-ink-soft">Wähle ein Thema. Du kannst auch spätere Aufgaben schon ausprobieren.</p>
    <div className="relative my-4">
      <Search className="absolute left-4 top-4 text-grape-dark" size={22} aria-hidden/>
      <input type="text" inputMode="search" aria-label="Übungen suchen" placeholder="Suche nach Plus, Uhr, Geld …"
        className="min-h-14 w-full rounded-2xl border-2 border-grape/20 bg-white px-12 outline-grape"
        value={query} onChange={event=>setQuery(event.target.value)}/>
      {query && <button aria-label="Suche löschen" onClick={()=>setQuery("")} className="absolute right-1 top-1 p-3"><X aria-hidden/></button>}
    </div>
    <div role="group" aria-label="Übungen filtern" className="flex flex-wrap gap-2">
      {filters.map(name=><button key={name} onClick={()=>setFilter(name)} aria-pressed={filter===name}
        className="min-h-11 rounded-full bg-white px-3 text-sm font-extrabold aria-pressed:bg-grape-dark aria-pressed:text-white">{name}</button>)}
    </div>
    {!searching && filter==="Alle" && <Link href={pathSkillHref(noCarrySkill.id)}
      className="mt-4 flex min-h-16 items-center gap-3 rounded-2xl bg-sky-light p-4">
      <span className="font-display text-2xl" aria-hidden>+ −</span>
      <span className="flex-1">{noCarrySkill.title}<span className="block text-sm text-ink-soft">Leicht, mittel oder schwer</span></span>
      <ChevronRight aria-hidden/>
    </Link>}
    <p role="status" className="my-4 text-sm text-ink-soft">
      {count===0 ? "Keine passende Übung gefunden." : count===1 ? "1 Übung" : count+" Übungen"}
    </p>
    {!count && <button className="min-h-12 rounded-xl bg-white px-4 text-grape-dark"
      onClick={()=>{setFilter("Alle");setQuery("");}}>Alle Übungen zeigen</button>}
    <div className="grid gap-3">
      {groups.map((group,i)=><details key={group.id+filter+searching} open={searching || groups.length===1}
        className="group rounded-[20px] bg-white shadow-sm">
        <summary className="flex min-h-20 cursor-pointer list-none items-center gap-3 p-4 [&::-webkit-details-marker]:hidden">
          <span className={`grid size-11 shrink-0 place-items-center rounded-2xl font-display text-xl ${colors[i%colors.length]}`}>{group.entries.length}</span>
          <span className="flex-1"><span className="block font-display text-xl font-semibold">{group.title}</span>
            <span className="text-sm text-ink-soft">{group.subtitle}</span></span>
          <ChevronDown aria-hidden className="group-open:rotate-180"/>
        </summary>
        <ul className="px-4 pb-2">
          {group.entries.map(entry=><li key={entry.href} className="border-t border-cloud py-1">
            <Link prefetch={false} href={entry.href} className="flex min-h-12 items-center justify-between gap-2 py-2 text-grape-dark">
              {entry.title}<ChevronRight aria-hidden size={18} className="shrink-0"/>
            </Link>
            {entry.variants.map(item=><Link key={item.href} prefetch={false} href={item.href}
              className="mb-1 flex min-h-11 items-center rounded-xl bg-mist px-3 py-2 text-sm">
              {item.title===entry.title ? "Andere Aufgaben dazu" : item.title}
            </Link>)}
          </li>)}
        </ul>
      </details>)}
    </div>
    <BottomNav/>
  </main>;
}
