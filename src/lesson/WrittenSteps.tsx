import { useState } from "react";
import { chunks, signOf, subtotal, validStep } from "@/game/writtenSteps";
import type { WrittenTask } from "@/game/types";
import { Button } from "@/ui/Button";
import type { FormatProps } from "./formats";

export function WrittenSteps({ task, status, onAnswer }: FormatProps<WrittenTask>) {
  const [used, setUsed] = useState<number[]>([]);
  const [part, setPart] = useState<number | null>(null);
  const [value, setValue] = useState("");
  const all = chunks(task.amount);
  const remaining = all.filter(number => !used.includes(number));
  const shown = status === "reveal" ? [...used, ...remaining] : used;
  const locked = status !== "ask";
  const finished = status === "right" || status === "reveal";
  const symbol = signOf(task);
  const current = subtotal(task, used);

  function checkStep() {
    if (locked || part === null) return;
    if (!validStep(task, used, part, value)) {
      onAnswer(false, `Beginne bei ${current}. Rechne nur ${symbol} ${part}.`);
      return;
    }
    const next = [...used, part];
    setUsed(next);
    setPart(null);
    setValue("");
    if (next.length === all.length) onAnswer(true);
  }

  return <section className="grid gap-3">
    <p>{task.amount} = {all.join(" + ")}. Wähle selbst, mit welchem Teil du rechnest.</p>
    {shown.length > 0 && <div className="rounded-xl bg-sky-light p-3">
      <strong>{status === "reveal" ? "Ein vollständiger Rechenweg" : "Dein Rechenweg"}</strong>
      <ol>{shown.map((number, index) => <li key={number}>
        {subtotal(task, shown.slice(0, index))} {symbol} {number} = {subtotal(task, shown.slice(0, index + 1))}
      </li>)}</ol>
    </div>}
    {finished ? <strong>{task.start} {symbol} {task.amount} = {subtotal(task, all)}</strong> : <>
      <fieldset>
        <legend>Welchen Teil rechnest du jetzt?</legend>
        {remaining.map(number => <button type="button" disabled={locked} key={number}
          aria-pressed={part === number}
          className={"mr-2 min-h-11 rounded-xl border px-4 " + (part === number ? "bg-grape-light" : "bg-white")}
          onClick={() => { setPart(number); setValue(""); }}>
          {symbol} {number}
        </button>)}
      </fieldset>
      {part !== null && <label className="font-bold">{current} {symbol} {part} =
        <input aria-label="Dein Ergebnis für diesen Schritt" inputMode="numeric" disabled={locked}
          className="ml-2 w-24 rounded border p-2" value={value}
          onChange={event => setValue(event.target.value)} />
      </label>}
      <Button disabled={locked || part === null || !value} onClick={checkStep}>Schritt prüfen</Button>
    </>}
  </section>;
}
