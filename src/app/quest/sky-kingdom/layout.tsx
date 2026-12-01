import type { ReactNode } from "react";
import { LegacyProfileSession } from "@/screens/LegacyProfileSession";

export default function SkyKingdomLayout({children}:{children:ReactNode}) {
  return <LegacyProfileSession>{children}</LegacyProfileSession>;
}
