"use client";

import {activeProfileId,needsProfilePick,useSave} from "@/game/state";
import {GameShell} from "@/games/GameShell";
import {StarRocket} from "@/games/StarRocket";
import {Onboarding} from "@/screens/Onboarding";
import {ProfilePicker} from "@/screens/ProfilePicker";
import {Splash} from "@/ui/chrome";

export default function StarRocketPage() {
  const save=useSave();
  if(!save)return <Splash/>;
  if(needsProfilePick())return <ProfilePicker/>;
  if(!save.profile)return <Onboarding/>;
  return <GameShell key={activeProfileId()} save={save} gameId="/spielen/sternenrakete" elapsed
    title="Sternen-Rakete" tone="#24275E"
    rules="Steuere die Rakete in fünf Flügen zum Zielstern. Du darfst vorwärts und rückwärts springen. Für jede Landung gibt es 10 Punkte. Es zählt deine tatsächliche Spielzeit.">
    {(finish,onScore)=><StarRocket onEnd={finish} onScore={onScore}/>}
  </GameShell>;
}
