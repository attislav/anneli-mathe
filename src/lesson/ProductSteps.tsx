import { useState } from "react";
import { productParts, productValues } from "@/game/productSteps";
import type { ProductTask } from "@/game/types";
import { Button } from "@/ui/Button";
import type { FormatProps } from "./formats";

const matches = (entry: string, expected: number) => /^\d+$/.test(entry) && Number(entry) === expected;

export function ProductSteps({task, status, onAnswer}: FormatProps<ProductTask>) {
  const [entries, setEntries] = useState(["",""]);
  const [combined, setCombined] = useState(false);
  const [total, setTotal] = useState("");
  const [probe, setProbe] = useState("");
  const [probeValue, setProbeValue] = useState("");
  const parts = productParts(task);
  const {given, result, operation, inverse} = productValues(task);
  const locked = status !== "ask";
  const finished = status === "right" || status === "reveal";

  function check() {
    if (locked) return;
    if (!combined) {
      const wrong = parts.findIndex((part,index) => !matches(entries[index],part.expected));
      if (wrong >= 0) {
        const part = parts[wrong].given;
        onAnswer(false,task.divide ? `Wie oft passt ${task.factor} in ${part}? Nutze eine Malaufgabe.`
          : `Prüfe ${part} · ${task.factor}. Denke an ${task.factor} gleich große Gruppen.`);
      } else setCombined(true);
      return;
    }
    if (!matches(total,result)) onAnswer(false,"Zähle deine beiden Teilergebnisse zusammen.");
    else if (probe !== inverse) onAnswer(false,"Mit welchem Zeichen machst du die erste Rechnung rückgängig?");
    else if (!matches(probeValue,given)) onAnswer(false,`Rechne deine Probe noch einmal: ${total} ${inverse} ${task.factor}. Welche Zahl erhältst du?`);
    else onAnswer(true);
  }

  return <section className="grid gap-3">
    <p>{given} = {parts[0].given} + {parts[1].given}. Rechne mit jedem Teil.</p>
    {parts.map((part,index) => <label key={index} className="block rounded-xl bg-sky-light p-2">
      {part.given} {operation} {task.factor} = {combined || finished ? <strong>{part.expected}</strong> :
        <input aria-label={`Ergebnis für ${part.given} ${operation} ${task.factor}`} inputMode="numeric"
          className="w-24 rounded border bg-white p-2" disabled={locked} value={entries[index]}
          onChange={event => setEntries(entries.map((old,i) => i === index ? event.target.value : old))}/>}
    </label>)}
    {finished ? <div className="rounded-xl bg-leaf-light p-3">
      <strong>{status === "right" ? "Dein Ergebnis" : "So geht es"}</strong>
      <p>{parts[0].expected} + {parts[1].expected} = {result}</p>
      <p>{given} {operation} {task.factor} = {result}</p>
      <p>Probe: {result} {inverse} {task.factor} = {given}</p>
    </div> : <>
      {combined && <>
        <label>Wie viel ist {parts[0].expected} + {parts[1].expected}? <input aria-label="Gesamtergebnis" inputMode="numeric"
          className="w-24 rounded border p-2" value={total} disabled={locked} onChange={event=>setTotal(event.target.value)}/></label>
        <fieldset><legend>Prüfe rückwärts. Welches Zeichen passt?</legend>
          <label>{total || "Dein Ergebnis"} {probe || "□"} {task.factor} = <input
            aria-label="Ergebnis der Umkehrprobe" inputMode="numeric" className="w-24 rounded border p-2"
            value={probeValue} disabled={locked} onChange={event=>setProbeValue(event.target.value)} /></label>
          {[["+", "Plus"], ["·", "Mal"], [":", "Geteilt"]].map(([symbol, name]) =>
            <button type="button" key={symbol} aria-pressed={probe===symbol} aria-label={name} disabled={locked}
              className={"mr-2 min-h-11 min-w-12 rounded-lg border p-2 " + (probe===symbol?"bg-grape-light":"bg-white")}
              onClick={()=>setProbe(symbol)}>{symbol}</button>)}
        </fieldset>
      </>}
      <Button disabled={locked || (combined ? !total || !probe || !probeValue : entries.some(entry=>!entry))}
        onClick={check}>{combined ? "Rechnung prüfen" : "Beide Teile prüfen"}</Button>
    </>}
  </section>;
}
