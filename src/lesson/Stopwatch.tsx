import { useState } from "react";
import { clockReading, fasterTeam, raceLabels, readDuration, relayTeams, type RaceResult } from "@/game/stopwatch";
import type { StopwatchTask } from "@/game/types";
import { Button } from "@/ui/Button";
import type { FormatProps } from "./formats";

function DurationField({ team, value, onChange }: { team: string; value: string; onChange: (value: string) => void }) {
  return <label className="flex flex-wrap items-center gap-2">
    {team}
    <input className="min-h-11 w-24 rounded-lg border p-2" aria-label={`Dauer der zweiten Strecke für ${team}`}
      inputMode="text" maxLength={8} value={value} onChange={event => onChange(event.target.value)} />
  </label>;
}

function ResultPicker({ value, onChange }: { value: RaceResult | null; onChange: (result: RaceResult) => void }) {
  return <fieldset><legend className="mb-1 font-bold">Wer war auf der zweiten Strecke schneller?</legend>
    <div className="flex flex-wrap gap-2">{(Object.keys(raceLabels) as RaceResult[]).map(result =>
      <button type="button" key={result} aria-pressed={value === result} onClick={() => onChange(result)}
        className={"min-h-11 rounded-xl border-2 px-3 " + (value === result ? "border-ink bg-sun-light" : "bg-white")}>{raceLabels[result]}</button>)}</div>
  </fieldset>;
}

function TimeBridge({ start, finish }: { start: number; finish: number }) {
  const fullMinute = start - start % 60 + 60;
  if (fullMinute >= finish) return <p>Von {clockReading(start)} bis {clockReading(finish)} sind es {finish - start} Sekunden.</p>;
  return <p>Von {clockReading(start)} bis {clockReading(fullMinute)} sind es {fullMinute - start} Sekunden,
    dann bis {clockReading(finish)} noch {finish - fullMinute} Sekunden. Zusammen sind das {finish - start} Sekunden.</p>;
}

function ResultSummary({ times }: { times: number[] }) {
  return <p>{relayTeams[0]} braucht {times[0]} Sekunden, {relayTeams[1]} braucht {times[1]} Sekunden.
    {" "}{times[0] === times[1] ? "Die zweite Strecke dauert bei beiden gleich lang." : `${raceLabels[fasterTeam(times)]} war auf der zweiten Strecke schneller.`}</p>;
}

export function Stopwatch({ task, status, onAnswer }: FormatProps<StopwatchTask>) {
  const [correcting, setCorrecting] = useState(false);
  const [times, setTimes] = useState(["", ""]);
  const [result, setResult] = useState<RaceResult | null>(null);
  const [updateTime, setUpdateTime] = useState("");
  const durations = task.runs.map(run => run.finish - run.split);
  const corrected = durations.map((duration, i) => i === task.changed ? task.correctedFinish - task.runs[i].split : duration);
  const finished = status === "right" || status === "reveal";
  const team = relayTeams[task.changed];

  function check() {
    if (status !== "ask") return;
    const answers = correcting ? [updateTime] : times;
    const expected = correcting ? [corrected[task.changed]] : durations;
    const wrong = answers.findIndex((value, i) => readDuration(value) !== expected[i]);
    if (wrong >= 0) {
      const index = correcting ? task.changed : wrong;
      const run = task.runs[index];
      const finish = correcting ? task.correctedFinish : run.finish;
      onAnswer(false, `Schau auf ${relayTeams[index]}: Wie viele Sekunden vergehen von ${clockReading(run.split)} bis ${clockReading(finish)}? Eine volle Minute hat 60 Sekunden.`);
    } else if (result !== fasterTeam(correcting ? corrected : durations)) {
      onAnswer(false, "Vergleiche deine Zeiten für die zweite Strecke. Wer braucht weniger Zeit? Sie können auch gleich lang sein.");
    } else if (correcting) onAnswer(true);
    else { setCorrecting(true); setResult(null); }
  }

  return <section className="grid gap-3">
    <p>Bei jedem Team laufen zwei Kinder nacheinander dieselbe Staffel. Die Stoppuhr startet bei 0:00 und läuft beim Wechsel weiter. Lies Minuten:Sekunden.</p>
    <table className="w-full rounded-xl bg-sky-light text-center">
      <caption className="font-bold">Die ersten Laufzettel</caption>
      <thead><tr>{["Team", "Beim Wechsel", "Im Ziel"].map(label => <th scope="col" key={label} className="p-1">{label}</th>)}</tr></thead>
      <tbody>{task.runs.map((run, i) => <tr key={i} className="border-t"><th scope="row">{relayTeams[i]}</th>
        <td className="p-1">{clockReading(run.split)}</td><td>{clockReading(run.finish)}</td></tr>)}</tbody>
    </table>
    {(correcting || finished) && <>
      <ResultSummary times={durations}/>
      <div role="status" className="rounded-xl bg-sun-light p-3"><strong>Ein Zielwert wurde falsch abgeschrieben.</strong>
        <p>Für {team} steht auf der Stoppuhr im Ziel <strong>{clockReading(task.correctedFinish)}</strong>. Beim Wechsel bleibt es bei {clockReading(task.runs[task.changed].split)}. Der andere Laufzettel stimmt.</p></div>
    </>}
    {finished ? <section className="grid gap-1"><h3 className="font-bold">Mit dem richtigen Zielwert</h3>
      <TimeBridge start={task.runs[task.changed].split} finish={task.correctedFinish}/>
      <ResultSummary times={corrected}/></section> :
      <fieldset disabled={status !== "ask"} className="grid gap-3"><legend className="font-bold">{correcting ? "Rechne mit dem richtigen Zielwert" : "Wie lange dauert die zweite Strecke?"}</legend>
        <p>Schreibe die Dauer in Sekunden oder als Minuten:Sekunden. Zum Beispiel bedeutet 1:05 dasselbe wie 65 Sekunden.</p>
        {correcting ? <DurationField team={team} value={updateTime} onChange={setUpdateTime}/> : relayTeams.map((label, i) =>
          <DurationField key={label} team={label} value={times[i]} onChange={value => setTimes(times.map((old,j) => i === j ? value : old))}/>)}
        <ResultPicker value={result} onChange={setResult}/>
        <Button onClick={check} disabled={result === null || (correcting ? !updateTime.trim() : times.some(value => !value.trim()))}>
          {correcting ? "Neue Zeiten prüfen" : "Laufzettel prüfen"}
        </Button>
      </fieldset>}
  </section>;
}
