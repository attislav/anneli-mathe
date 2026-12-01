"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import type { Tier } from "@/game/adaptive";
import { activeProfileId, needsProfilePick, useSave } from "@/game/state";
import { Splash } from "@/ui/chrome";
import { LessonScreen } from "@/lesson/LessonScreen";
import { ProfilePicker } from "@/screens/ProfilePicker";
import { Onboarding } from "@/screens/Onboarding";

function Inner() {
  const params = useSearchParams();
  const save = useSave();
  if (!save) return <Splash />;
  if (needsProfilePick())return <ProfilePicker/>;
  if (!save.profile) return <Onboarding />;
  const requested = Number(params.get("t"));
  const tier = (Number.isInteger(requested) ? Math.min(2, Math.max(0, requested)) : 0) as Tier;
  return <LessonScreen key={activeProfileId()+"-"+save.grade} save={save} nodeId={params.get("n") ?? ""} tier={tier} />;
}

export default function LessonPage() {
  return (
    <Suspense fallback={<Splash />}>
      <Inner />
    </Suspense>
  );
}
