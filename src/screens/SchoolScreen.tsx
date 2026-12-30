"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { LAB_TOPICS, type LabTopic } from "@/game/lab";
import { SchoolRound, setSchoolTopics } from "@/game/schoolAssignment";
import { assignmentFromLink, assignmentHref, LAB_GROUPS } from "@/game/schoolSelection";
import { activeProfileId, useSave, needsProfilePick } from "@/game/state";
import { Button } from "@/ui/Button";
import { Splash } from "@/ui/chrome";
import { LabActivity } from "./LabScreen";
import { Onboarding } from "./Onboarding";
import { ProfilePicker } from "./ProfilePicker";
import { CopyPracticeLink } from "./TopicLink";

export function SchoolScreen() {
  const save = useSave();
  const params=useSearchParams();
  const start = params.get("start") === "1";
  if (!save) return <Splash />;
  if (needsProfilePick()) return <ProfilePicker />;
  if (!save.profile) return <Onboarding />;
  const owner = activeProfileId();
  const key=owner+"-"+save.grade;
  if(params.has("themen")){
    const topics=assignmentFromLink(params.getAll("themen"));
    if(!topics)return <main className="mx-auto grid max-w-xl gap-4 p-5"><h1 className="font-display text-2xl">Dieser Auftragslink ist unvollständig.</h1>
      <p>Ein Schulauftrag enthält zwei oder drei verschiedene Themen.</p><Link className="min-h-11 underline" href="/labor/schulauftrag/">Zu meinem Schulauftrag</Link></main>;
    return <SharedAssignment key={key+topics.join(",")} owner={owner} name={save.profile.name} topics={topics} saved={save.schoolTopics}/>;
  }
  const manage = params.get("bearbeiten") === "1";
  return <Assignment key={[key,manage,start].join("-")} owner={owner} name={save.profile.name} topics={save.schoolTopics} start={start} manage={manage} />;
}

function AssignmentLink({topics}:{topics:LabTopic[]}){
  const href=assignmentHref(topics);
  return href&&<CopyPracticeLink key={href} href={href} name="Auftragslink" label="Link für diesen Schulauftrag kopieren"/>;
}

function SharedAssignment({owner,name,topics,saved}:{owner:string;name:string;topics:LabTopic[];saved:LabTopic[]}){
  const [round,setRound]=useState<SchoolRound|null>(null);
  useEffect(()=>round?.attach(),[round]);
  const play=()=>setRound(new SchoolRound(owner,topics));
  const same=topics.length===saved.length&&topics.every(t=>saved.includes(t));
  if(round)return <LabActivity key={round.id} round={round} onReplay={play} onBack={()=>setRound(null)} backLabel="Zurück zum geteilten Auftrag"/>;
  return <main className="mx-auto grid min-h-dvh max-w-xl content-start gap-4 bg-mist p-5">
    <Link href="/labor/schulauftrag/" className="min-h-11 py-2 underline">← Zu meinem Schulauftrag</Link>
    <h1 className="font-display text-3xl">Ein Schulauftrag für dich</h1>
    <p>{name}, jedes Thema kommt zweimal dran. Du kannst diese Runde direkt ausprobieren.</p>
    <ul className="grid gap-1 rounded-xl bg-white p-3">{topics.map(topic=><li key={topic}>{LAB_TOPICS[topic].title}</li>)}</ul>
    <Button onClick={play}>{topics.length*2} Aufgaben ausprobieren</Button>
    {same?<p role="status">Diese Themen sind als dein Schulauftrag gespeichert.</p>:<>
      {saved.length>0&&<p>Beim Übernehmen ersetzt du die Themen in deinem bisherigen Schulauftrag.</p>}
      <Button tone="white" onClick={()=>setSchoolTopics(owner,topics)}>Als meinen Schulauftrag übernehmen</Button>
    </>}
  </main>;
}

function Assignment({ owner, topics, name, start, manage }: { owner: string; topics: LabTopic[]; name: string; start: boolean; manage: boolean }) {
  const [round, setRound] = useState(() => start && topics.length ? new SchoolRound(owner, topics) : null);
  useEffect(()=>round?.attach(),[round]);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<LabTopic[]>([]);
  const choosing = manage && (editing || topics.length === 0);
  function play() {
    setRound(topics.length ? new SchoolRound(owner, topics) : null);
  }
  function toggle(topic: LabTopic) {
    setDraft(old => old.includes(topic) ? old.filter(t => t !== topic) : old.length < 3 ? [...old, topic] : old);
  }
  if (round) return <LabActivity key={round.id} round={round} onReplay={play} onBack={() => setRound(null)} backLabel="Zurück zum Schulauftrag" />;
  return <main className="mx-auto grid min-h-dvh max-w-xl content-start gap-4 bg-mist p-5">
    <Link className="w-fit rounded-xl bg-white px-4 py-2" href="/">← Zum Lernpfad</Link>
    <header><h1 className="font-display text-3xl">Mein Schulauftrag</h1><p>Für {name}</p></header>
    {choosing ? <>
      <fieldset className="grid grid-cols-2 gap-2"><legend className="mb-3">Wähle zwei oder drei Themen. Jedes kommt zweimal dran.</legend>
        {LAB_GROUPS.map(group => <div key={group.title} className="col-span-2 grid grid-cols-2 gap-2">
          <h2 className="col-span-2 mt-2 font-display text-lg">{group.title}</h2>
        {group.topics.map(topic => <button key={topic} type="button" aria-pressed={draft.includes(topic)}
          disabled={!draft.includes(topic) && draft.length >= 3} onClick={() => toggle(topic)}
          className="min-h-14 rounded-xl border-2 border-transparent bg-white p-2 aria-pressed:border-grape aria-pressed:bg-grape-light disabled:opacity-50">
          {LAB_TOPICS[topic].title}</button>)}</div>)}
      </fieldset>
      <Button disabled={draft.length < 2} onClick={() => { setSchoolTopics(owner, draft); setEditing(false); }}>Auftrag speichern</Button>
      <AssignmentLink topics={draft}/>
      {topics.length > 0 && <Button tone="white" onClick={() => setEditing(false)}>Abbrechen</Button>}
    </> : topics.length === 0 ? <p>Für dich ist gerade kein Schulauftrag vorbereitet.</p> : <>
      <ul className="rounded-2xl bg-white p-4">{topics.map(topic => <li key={topic}>{LAB_TOPICS[topic].title}</li>)}</ul>
      <Button onClick={play}>{topics.length * 2} Aufgaben starten</Button>
      {manage && <>
      <AssignmentLink topics={topics}/>
      <Button tone="white" onClick={() => { setDraft([...topics]); setEditing(true); }}>Themen ändern</Button>
      <button type="button" className="min-h-11 text-ink-soft" onClick={() => { setSchoolTopics(owner, []); setDraft([]); }}>Auftrag löschen</button>
      </>}
    </>}
  </main>;
}
