"use client";

import { activeProfileId, needsProfilePick, useSave } from "@/game/state";
import { Splash } from "@/ui/chrome";
import { ProfilePicker } from "@/screens/ProfilePicker";
import { Onboarding } from "@/screens/Onboarding";
import { ReportScreen } from "@/screens/ReportScreen";

export default function ReportPage() {
  const save = useSave();
  if (!save) return <Splash />;
  if (needsProfilePick()) return <ProfilePicker />;
  if (!save.profile) return <Onboarding />;
  return <ReportScreen key={activeProfileId()} save={save} />;
}
