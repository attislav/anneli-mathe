import { wordsIn } from "@/game/mathWords";

export function WordHelp({ text }: { text: string }) {
  const words = wordsIn(text);
  if (!words.length) return null;
  return <details className="mb-3 rounded-xl bg-sky-light px-3 text-ink">
    <summary className="min-h-11 cursor-pointer py-2 font-bold">Wort-Hilfe</summary>
    <dl className="grid gap-2 pb-3">{words.map(word=><div key={word.term}>
      <dt className="font-bold">{word.term}</dt><dd>{word.meaning}</dd>
    </div>)}</dl>
  </details>;
}
