"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { LAB_TOPICS, LabRound, type LabTopic } from "@/game/lab";
import { activeProfileId, needsProfilePick, useSave } from "@/game/state";
import { topicFromLink } from "@/game/topicLink";
import { PathSkillRound, isPathSkill } from "@/game/pathPractice";
import { getSkill } from "@/game/skills";
import { PathTopics } from "@/screens/PathTopics";
import { Coverage, SkillStation } from "@/screens/SkillStation";
import { LabActivity } from "@/screens/LabScreen";
import { RoundSize } from "@/screens/LabSearch";
import { Onboarding } from "@/screens/Onboarding";
import { ProfilePicker } from "@/screens/ProfilePicker";
import { Button, LinkButton } from "@/ui/Button";
import { Splash } from "@/ui/chrome";

type Selection = { topic: LabTopic } | { skill: string };

function TopicPractice({ selection, owner }: { selection: Selection; owner: string }) {
  const [size, setSize] = useState<1|5>(1);
  const [round, setRound] = useState<LabRound | PathSkillRound | null>(null);
  useEffect(()=>()=>{if(round instanceof PathSkillRound)round.close();},[round]);
  const info = "topic" in selection ? LAB_TOPICS[selection.topic] : {title:getSkill(selection.skill).title,prompt:"Übe dieses Pfadthema in deinem Tempo."};
  if (round) return <LabActivity key={round.id} round={round} backLabel="Zum Start dieses Themas"
    onBack={()=>setRound(null)} onReplay={()=>setRound(round.replay())}/>;
  return <main className="mx-auto grid min-h-dvh max-w-xl content-start gap-4 bg-mist p-5">
    <h1 className="font-display text-3xl">{info.title}</h1>
    <p>{info.prompt}</p>
    <RoundSize size={size} onChange={setSize}/>
    <Button onClick={()=>setRound("topic" in selection ? new LabRound(selection.topic, owner, size) : PathSkillRound.start(owner,selection.skill,size))}>Übung starten</Button>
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
  if(topic) return <TopicPractice key={key} selection={{topic}} owner={owner}/>;
  if(skill===null) {
    const query=(params.get("suche")??"").slice(0,100);
    return <PathTopics key={key+query} grade={save.grade} initialQuery={query}/>;
  }
  if(!isPathSkill(save.grade,skill))return <MissingTopic href="/labor/thema/"/>;
  return <TopicPractice key={key} selection={{skill}} owner={owner}/>;
}

export default function TopicPage() {
  return <Suspense fallback={<Splash/>}><LinkedTopic/></Suspense>;
}
