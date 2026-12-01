import { pick, shuffle } from "./random";
import type { Level, PaperPunchTask } from "./types";

type Fold = PaperPunchTask["folds"][number];

export function paperCells(side: number, folds: Fold[]) {
  const width = folds.includes("links") ? side / 2 : side;
  const height = folds.includes("oben") ? side / 2 : side;
  return Array.from({length: width * height}, (_, i) => Math.floor(i / width) * side + i % width);
}

export function openPunches(side: number, folds: Fold[], punches: number[], steps = folds.length) {
  let holes = [...punches];
  for (const fold of [...folds].reverse().slice(0, steps)) {
    const reflected = holes.map(id => {
      const row = Math.floor(id / side);
      const column = id % side;
      return fold === "links" ? row * side + side - 1 - column : (side - 1 - row) * side + column;
    });
    holes = [...holes, ...reflected];
  }
  return holes.sort((a,b) => a-b);
}

export function sameHoles(actual: number[], expected: number[]) {
  return actual.length === expected.length && expected.every(id => actual.includes(id));
}

export function transferPunches(task: Pick<PaperPunchTask,"side"|"folds"|"targetPunches">, own: number[]) {
  if (!sameHoles(own, task.targetPunches)) return task.targetPunches;
  const cells = paperCells(task.side, task.folds);
  const replacement = cells.find(id => !own.includes(id))!;
  return [replacement, ...task.targetPunches.slice(1)];
}

export function paperPunch(level: Level): Omit<PaperPunchTask, "id" | "skillId" | "level"> {
  const side = level === 5 ? 6 : 4;
  const first = pick<Fold>(["links", "oben"]);
  const folds: Fold[] = level < 3 ? [first] : [first, first === "links" ? "oben" : "links"];
  const count = level < 2 ? 1 : level >= 4 ? 2 : pick([1,2]);
  return {
    format:"paper-punch", side, folds, targetPunches:shuffle(paperCells(side, folds)).slice(0,count),
    question:"Wo erscheinen deine Löcher, wenn du das Papier öffnest?",
    hint:"Jedes Loch kommt auf der anderen Seite der Faltkante noch einmal vor. Es ist auf beiden Seiten gleich weit von der Kante entfernt.",
    solution:"Beim Öffnen entsteht zu jedem Loch ein Spiegelbild. Bei zwei Faltungen wird jedes einzelne Loch zu vier Löchern.",
  };
}
