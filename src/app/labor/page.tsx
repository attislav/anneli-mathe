import type { Metadata } from "next";
import { PausedLab } from "@/screens/PausedLab";

export const metadata: Metadata = { title: "Mathe-Labor — Sternenpfad" };

export default function LabPage() {
  return <PausedLab />;
}
