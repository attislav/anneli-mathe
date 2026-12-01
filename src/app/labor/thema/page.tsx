"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { LAB_TOPICS, LabRound, type LabTopic } from "@/game/lab";
import { activeProfileId, needsProfilePick, useSave } from "@/game/state";
import { topicFromLink } from "@/game/topicLink";
import { LabActivity } from "@/screens/LabScreen";
import { RoundSize } from "@/screens/LabSearch";
import { Onboarding } from "@/screens/Onboarding";
import { ProfilePicker } from "@/screens/ProfilePicker";
import { Button, LinkButton } from "@/ui/Button";
import { Splash } from "@/ui/chrome";

function TopicPractice({ topic, owner }: { topic: LabTopic; owner: string }) {
  const [size, setSize] = useState<1|5>(1);
  const [round, setRound] = useState<LabRound | null>(null);
  const info = LAB_TOPICS[topic];
  if (round) return <LabActivity key={round.id} round={round} backLabel="Zum Start dieses Themas"
    onBack={()=>setRound(null)} onReplay={()=>setRound(round.replay())}/>;
  return <main className="mx-auto grid min-h-dvh max-w-xl content-start gap-4 bg-mist p-5">
    <h1 className="font-display text-3xl">{info.title}</h1>
    <p>{info.prompt}</p>
    <RoundSize size={size} onChange={setSize}/>
    <Button onClick={()=>setRound(new LabRound(topic, owner, size))}>Übung starten</Button>
    <LinkButton href="/labor/" tone="white">Alle Themen im Labor</LinkButton>
  </main>;
}

function LinkedTopic() {
  const params = useSearchParams();
  const save = useSave();
  const topic = topicFromLink(params.get("t"));
  if (!save) return <Splash/>;
  if (!topic) return <main className="mx-auto grid max-w-xl gap-4 p-5">
    <h1 className="font-display text-2xl">Dieses Thema wurde nicht gefunden.</h1>
    <LinkButton href="/labor/">Thema im Labor wählen</LinkButton>
  </main>;
  if (needsProfilePick()) return <ProfilePicker/>;
  if (!save.profile) return <Onboarding/>;
  const owner = activeProfileId();
  return <TopicPractice key={owner+"-"+topic} topic={topic} owner={owner}/>;
}

export default function TopicPage() {
  return <Suspense fallback={<Splash/>}><LinkedTopic/></Suspense>;
}
