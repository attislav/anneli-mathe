"use client";

import { Fragment, type ReactNode } from "react";
import { activeProfileId, needsProfilePick, profileList, useSave } from "@/game/state";
import { Splash } from "@/ui/chrome";
import { Onboarding } from "./Onboarding";
import { ProfilePicker } from "./ProfilePicker";

/** A new device can still use the standalone training or story before onboarding. */
export function LegacyProfileSession({children}:{children:ReactNode}) {
  const save = useSave();
  if (!save) return <Splash/>;
  if (needsProfilePick()) return <ProfilePicker/>;
  if (!save.profile && profileList().length) return <Onboarding/>;
  return <Fragment key={activeProfileId()}>{children}</Fragment>;
}
