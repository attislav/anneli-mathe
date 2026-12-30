import { LinkButton } from "@/ui/Button";

export function PausedLab() {
  return (
    <main className="mx-auto grid min-h-dvh max-w-xl content-center gap-4 bg-mist p-5 text-center">
      <h1 className="font-display text-3xl">Das Mathe-Labor macht Pause</h1>
      <p>Auf deinem Lernpfad kannst du weiter Mathe üben.</p>
      <LinkButton href="/">Zum Lernpfad</LinkButton>
    </main>
  );
}
