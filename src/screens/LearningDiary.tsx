import Link from "next/link";
import {useState} from "react";
import {diaryDays,type DiaryPeriod} from "@/game/learningDiary";
import type {SaveState} from "@/game/state";

export const diaryHref="/ich/?heft=1";

export function LearningDiary({save}:{save:SaveState}){
  const [period,setPeriod]=useState<DiaryPeriod>("today");
  const days=diaryDays(save,period);
  const title=new Intl.DateTimeFormat("de-DE",{weekday:"long",day:"numeric",month:"long"});
  return <main className="mx-auto grid min-h-dvh max-w-xl content-start gap-4 bg-mist p-5">
    <Link href="/ich/" className="min-h-11 justify-self-start py-2 underline">← Zu mir</Link>
    <h1 className="font-display text-3xl">Mein Lernheft</h1>
    <p>{save.profile?.name}, hier siehst du, was du geübt hast. Ein Thema kannst du mit einer neuen Aufgabe wieder aufgreifen.</p>
    <div role="group" aria-label="Zeitraum wählen" className="flex flex-wrap gap-2">
      {([["today","Heute"],["yesterday","Gestern"],["week","Letzte 7 Tage"]] as const).map(([id,label])=><button type="button" className={"min-h-11 rounded-xl border-2 px-3 "+(id===period?"border-grape bg-grape-light":"bg-white")}
        key={id} aria-pressed={id===period} onClick={()=>setPeriod(id)}>{label}</button>)}
    </div>
    {!days.length?<div className="rounded-xl bg-white p-3"><p>Für diesen Zeitraum ist dein Lernheft noch leer.</p>
      <Link href="/labor/thema/" className="inline-flex min-h-11 items-center underline">Ein Thema zum Üben wählen</Link></div>:
      days.map(day=><section key={day.day} className="rounded-2xl bg-white p-3">
        <h2 className="font-display text-xl">{title.format(day.date)}</h2>
        <p>{day.count===1?"1 bearbeitete Aufgabe":day.count+" bearbeitete Aufgaben"}</p>
        <ul className="mt-2 grid gap-2">{day.topics.map(topic=><li key={topic.id} className="rounded-xl bg-sky-light px-3 py-2">
          <strong>{topic.title}</strong><span className="ml-1 text-sm">· {topic.count===1?"1 Aufgabe":topic.count+" Aufgaben"}</span>
          {topic.href&&<Link href={topic.href} aria-label={topic.title+" wieder üben"} className="flex min-h-11 w-fit items-center underline">Wieder üben</Link>}
        </li>)}</ul>
      </section>)}
  </main>;
}
