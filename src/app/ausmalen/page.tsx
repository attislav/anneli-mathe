"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { activeProfileId, needsProfilePick, useSave } from "@/game/state";
import { Splash } from "@/ui/chrome";
import { ProfilePicker } from "@/screens/ProfilePicker";
import { Onboarding } from "@/screens/Onboarding";
import { ColoringScreen } from "@/screens/ColoringScreen";

function Inner() {
  const params = useSearchParams();
  const save = useSave();
  if (!save) return <Splash />;
  if (needsProfilePick()) return <ProfilePicker />;
  if (!save.profile) return <Onboarding />;
  return <ColoringScreen key={activeProfileId()} save={save} pageId={params.get("b") ?? ""} />;
}

export default function ColoringPage() {
  return (
    <Suspense fallback={<Splash />}>
      <Inner />
    </Suspense>
  );
}
