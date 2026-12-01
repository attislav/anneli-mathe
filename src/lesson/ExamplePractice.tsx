import { useState } from "react";
import { getSkill } from "@/game/skills";
import { TaskView } from "./formats";
import type { LessonExample } from "./recap";

/** Kurzes Nachvollziehen der eigenen Aufgabe, ohne einen neuen Erstversuch zu protokollieren. */
export function ExamplePractice({ example }: { example: LessonExample }) {
  const [started, setStarted] = useState(false);
  const [solved, setSolved] = useState(false);
  const [hint, setHint] = useState("");
  const { task } = example;
  return <details onToggle={event => { if (event.currentTarget.open) setStarted(true); }}>
    <summary className="cursor-pointer py-2 font-bold">{example.corrected ? "Meine Korrektur noch einmal ausprobieren" : "Eine Aufgabe noch einmal ausprobieren"}</summary>
    {started && <div className="grid gap-3 pt-1">
      <p className="text-sm font-bold">{getSkill(task.skillId).title}</p>
      <p>{task.question}</p>
      <TaskView task={task} status={solved ? "right" : "ask"} onAnswer={(ok, why) => {
        setSolved(ok);
        setHint(ok ? "Geschafft!" : why ?? task.hint);
      }}/>
      <p role="status">{hint}</p>
    </div>}
  </details>;
}
