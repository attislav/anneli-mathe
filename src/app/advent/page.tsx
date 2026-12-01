"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { activeProfileId, needsProfilePick, useSave } from "@/game/state";
import { Splash } from "@/ui/chrome";
import { ProfilePicker } from "@/screens/ProfilePicker";
import { Onboarding } from "@/screens/Onboarding";
import { AdventScreen } from "@/screens/AdventScreen";

function Inner() {
  const params = useSearchParams();
  const save = useSave();
  if (!save) return <Splash />;
  if (needsProfilePick()) return <ProfilePicker />;
  if (!save.profile) return <Onboarding />;
  return <AdventScreen key={activeProfileId()} save={save} preview={params.get("vorschau") === "1"} />;
}

export default function AdventPage() {
  return (
    <Suspense fallback={<Splash />}>
      <Inner />
    </Suspense>
  );
}
