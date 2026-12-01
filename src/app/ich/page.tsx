"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { activeProfileId, needsProfilePick, useSave } from "@/game/state";
import { Splash } from "@/ui/chrome";
import { Onboarding } from "@/screens/Onboarding";
import { MeScreen } from "@/screens/MeScreen";
import { LearningDiary } from "@/screens/LearningDiary";
import { ProfilePicker } from "@/screens/ProfilePicker";

function ProfilePage() {
  const diary=useSearchParams().get("heft")==="1";
  const save = useSave();
  if (!save) return <Splash />;
  if(needsProfilePick())return <ProfilePicker/>;
  if (!save.profile) return <Onboarding />;
  const owner=activeProfileId();
  return diary?<LearningDiary key={owner} save={save}/>:<MeScreen key={owner} save={save} />;
}

export default function MePage(){
  return <Suspense fallback={<Splash/>}><ProfilePage/></Suspense>;
}
