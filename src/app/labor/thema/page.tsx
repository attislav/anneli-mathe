"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { practiceLevel, type PracticeChallenge } from "@/game/adaptive";
import { LAB_TOPICS, LabRound, type LabTopic } from "@/game/lab";
import { activeProfileId, masteryOf, needsProfilePick, useSave } from "@/game/state";
import { topicFromLink } from "@/game/topicLink";
import { PathSkillRound, isPathSkill } from "@/game/pathPractice";
import { getSkill } from "@/game/skills";
import { noCarrySkill, operations, stages, type PracticeChoice } from "@/game/withoutCarry";
import { PathTopics } from "@/screens/PathTopics";
import { Coverage, SkillStation } from "@/screens/SkillStation";
import { LabActivity } from "@/screens/LabScreen";
import { RoundSize } from "@/screens/LabSearch";
import { Onboarding } from "@/screens/Onboarding";
import { ProfilePicker } from "@/screens/ProfilePicker";
import { Button, LinkButton } from "@/ui/Button";
import { Splash } from "@/ui/chrome";

type Selection = { topic: LabTopic } | { skill: string };

function TopicPractice({ selection, owner, mastery }: { selection: Selection; owner: string; mastery: number }) {
  const [challenge,setChallenge] = useState<PracticeChallenge>("auto");
  const [mode,setMode] = useState<PracticeChoice["mode"]>("mixed");
  const level = practiceLevel(mastery,challenge);
  const [size, setSize] = useState<1|5>(1);
  const [round, setRound] = useState<LabRound | PathSkillRound | null>(null);
  useEffect(()=>()=>round?.close(),[round]);
  const info = "topic" in selection ? LAB_TOPICS[selection.topic] : {title:getSkill(selection.skill).title,prompt:"Übe dieses Pfadthema in deinem Tempo."};
  if (round) return <LabActivity key={round.id} round={round} backLabel="Zum Start dieses Themas"
    onBack={()=>setRound(null)} onReplay={()=>setRound(round.replay())}/>;
  return <main className="mx-auto grid min-h-dvh max-w-xl content-start gap-4 bg-mist p-5">
    <h1 className="font-display text-3xl">{info.title}</h1>
    {"skill" in selection && selection.skill===noCarrySkill.id ? <>
      <fieldset>
        <legend className="mb-2 font-bold">Was möchtest du üben?</legend>
        <div className="flex gap-1 rounded-2xl bg-white p-1">
          {(Object.keys(operations) as PracticeChoice["mode"][]).map(key =>
            <button key={key} aria-pressed={mode===key} onClick={()=>setMode(key)}
              className="min-h-12 flex-1 rounded-xl font-bold aria-pressed:bg-grape-dark aria-pressed:text-white">
              {operations[key]}
            </button>)}
        </div>
      </fieldset>
      <p className="font-bold">Wähle eine Stufe für 10 Aufgaben.</p>
      {stages.map(stage=><button key={stage.level} onClick={()=>setRound(PathSkillRound.fixedHundred(owner,{level:stage.level,mode}))}
        className={`flex items-center justify-between gap-2 rounded-2xl border-b-4 border-black/10 px-4 py-3 text-left active:translate-y-1 ${stage.color}`}>
        <span><strong className="block text-xl">{stage.name}</strong>{stage.topic}</span>
        <span className="text-right text-lg font-bold tabular-nums">
          {mode!=="minus" && <span className="block">{stage.plus}</span>}
          {mode!=="plus" && <span className="block">{stage.minus}</span>}
        </span>
      </button>)}
      <p className="text-sm text-ink-soft">Deine Stufe bleibt die ganze Runde gleich. Deine Versuche siehst du im Lernbericht.</p>
      <LinkButton href="/" tone="white">Zum Lernpfad</LinkButton>
    </> : <>
    <p>{info.prompt}</p>
    <RoundSize size={size} onChange={setSize}/>
    <label className="grid gap-1 font-bold">Wie möchtest du üben?
      <select className="min-h-11 rounded-xl border bg-white px-2" value={challenge} onChange={event=>setChallenge(event.target.value as PracticeChallenge)}>
        <option value="auto">Automatisch passend</option>
        <option value="easier">Leichter üben</option>
        <option value="harder">Kniffliger üben</option>
      </select>
    </label>
    <p role="status">{challenge==="auto" ? `Du startest auf Stufe ${level} von 5. Die nächsten Aufgaben passen sich dir an.` :
      `Du probierst Stufe ${level} von 5 aus. ${level===practiceLevel(mastery) ? (level===1?"Das ist die leichteste Stufe. ":"Das ist die kniffligste Stufe. ") : ""}Deine übliche Stufe bleibt dabei gleich.`}</p>
    <Button onClick={()=>setRound("topic" in selection ? new LabRound(selection.topic, owner, size, undefined, challenge) : PathSkillRound.start(owner,selection.skill,size,challenge))}>Übung starten</Button>
    </>}
    <SkillStation skill={"topic" in selection?LAB_TOPICS[selection.topic].skillId:selection.skill}/>
    {"topic" in selection ? <LinkButton href="/labor/" tone="white">Alle Themen im Labor</LinkButton>
      : <LinkButton href="/labor/thema/" tone="white">Andere Pfadthemen</LinkButton>}
  </main>;
}

function MissingTopic({ href }: { href: string }) {
  return <main className="mx-auto grid max-w-xl gap-4 p-5">
    <h1 className="font-display text-2xl">Dieses Thema wurde nicht gefunden.</h1>
    <LinkButton href={href}>Anderes Thema wählen</LinkButton>
  </main>;
}

function LinkedTopic() {
  const params = useSearchParams();
  const save = useSave();
  const topic = topicFromLink(params.get("t"));
  const skill = params.get("k");
  if (!save) return <Splash/>;
  if (params.has("t") && (!topic || skill!==null)) return <MissingTopic href="/labor/"/>;
  if (needsProfilePick()) return <ProfilePicker/>;
  if (!save.profile) return <Onboarding/>;
  const owner = activeProfileId();
  if(params.get("uebersicht")==="1" && !topic && skill===null)return <Coverage key={owner+"-"+save.grade} save={save}/>;
  const key=[owner,save.grade,topic,skill].join("-");
  if(topic) return <TopicPractice key={key} selection={{topic}} owner={owner} mastery={masteryOf(save,LAB_TOPICS[topic].skillId)}/>;
  if(skill===null) {
    const query=(params.get("suche")??"").slice(0,100);
    return <PathTopics key={key+query} grade={save.grade} initialQuery={query}/>;
  }
  if(skill!==noCarrySkill.id && !isPathSkill(save.grade,skill))return <MissingTopic href="/labor/thema/"/>;
  return <TopicPractice key={key} selection={{skill}} owner={owner} mastery={masteryOf(save,skill)}/>;
}

export default function TopicPage() {
  return <Suspense fallback={<Splash/>}><LinkedTopic/></Suspense>;
}
