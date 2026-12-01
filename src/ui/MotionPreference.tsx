"use client";

import { useLayoutEffect } from "react";
import { useSave } from "@/game/state";

/** The device preference is handled directly by CSS, even before hydration. */
export function MotionPreference() {
  const quiet = useSave()?.settings.quietDisplay === true;
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.toggleAttribute("data-quiet-display", quiet);
    return () => root.removeAttribute("data-quiet-display");
  }, [quiet]);
  return null;
}
