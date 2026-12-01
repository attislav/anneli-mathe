"use client";

import { activeProfileId, needsProfilePick, useSave } from "@/game/state";
import { Splash } from "@/ui/chrome";
import { ProfilePicker } from "@/screens/ProfilePicker";
import { Onboarding } from "@/screens/Onboarding";
import { GameShell } from "@/games/GameShell";
import { TenTower } from "@/games/TenTower";

export default function TenTowerPage() {
  const save = useSave();
  if (!save) return <Splash />;
  if (needsProfilePick()) return <ProfilePicker />;
  if (!save.profile) return <Onboarding />;
  return (
    <GameShell key={activeProfileId()} save={save} gameId="/spielen/zehnerturm" title="Zehner-Turm" rules="Tippe auf den Turm, auf den der Klotz fallen soll. Ist ein Turm genau 10, knallt er und du bekommst 10 Punkte! Zu viel passt nicht drauf." tone="#3A3E85">
      {(finish) => <TenTower onEnd={finish} />}
    </GameShell>
  );
}
