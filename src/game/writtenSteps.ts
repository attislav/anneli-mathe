import { pick, randInt } from "./random";
import type { Level, WrittenTask } from "./types";

export type WrittenProblem = { start: number; amount: number; subtract: boolean };

export const signOf = (problem: WrittenProblem) => problem.subtract ? "−" : "+";

export function chunks(amount: number) {
  return [Math.floor(amount / 100) * 100, Math.floor(amount / 10) % 10 * 10, amount % 10].filter(Boolean);
}

export function subtotal(problem: WrittenProblem, steps: number[]) {
  return steps.reduce((value, part) => value + (problem.subtract ? -part : part), problem.start);
}

export function validStep(problem: WrittenProblem, used: number[], part: number, answer: string) {
  return chunks(problem.amount).includes(part) && !used.includes(part)
    && /^\d+$/.test(answer) && Number(answer) === subtotal(problem, [...used, part]);
}

function workedSolution(problem: WrittenProblem) {
  let current = problem.start;
  return chunks(problem.amount).map(part => {
    const next = current + (problem.subtract ? -part : part);
    const equation = `${current} ${signOf(problem)} ${part} = ${next}.`;
    current = next;
    return equation;
  }).join(" ");
}

export function writtenSteps(level: Level, subtract: boolean): Omit<WrittenTask, "id" | "level" | "skillId"> {
  const ones = randInt(2, 8);
  const tensDigit = randInt(1, 7);
  const amount = ones + tensDigit * 10 + (level >= 3 ? randInt(1, 3) * 100 : 0);

  // Erst eine passende Addition bauen, dann für Minus umkehren.
  const startTens = level === 1 ? randInt(0, 8 - tensDigit)
    : level >= 4 ? randInt(10 - tensDigit, 9) : randInt(1, 8);
  const startOnes = level === 1 ? randInt(0, 9 - ones) : randInt(10 - ones, 9);
  const smaller = randInt(1, 5) * 100 + startTens * 10 + startOnes;
  let start = subtract ? smaller + amount : smaller;
  if (level === 5) start = pick(subtract ? [start, 1000, amount] : [start, 1000 - amount]);

  const problem = { start, amount, subtract };
  return {
    ...problem,
    format: "written-steps",
    question: `Rechne ${start} ${signOf(problem)} ${amount} in Teilschritten.`,
    hint: `Zerlege ${amount} in ${chunks(amount).join(" + ")}. Rechne nach jedem Teil mit deinem neuen Zwischenstand weiter.`,
    solution: workedSolution(problem),
  };
}

export function writtenTransfer(previous: WrittenTask) {
  const candidates = [-100, -10, 10, 100].map(shift => previous.start + shift).filter(start => {
    const end = subtotal({ ...previous, start }, [previous.amount]);
    return start >= 100 && start <= 1000 && end >= 0 && end <= 1000;
  });
  const start = pick(candidates);
  const problem = { ...previous, start };
  return {
    format: "input" as const,
    question: "Nutze deinen Rechenweg mit dem neuen Startwert.",
    term: `${start} ${signOf(problem)} ${problem.amount} = ?`,
    answer: subtotal(problem, [problem.amount]),
    hint: `Die Teilzahlen bleiben ${chunks(problem.amount).join(", ")}. Beginne jetzt bei ${start}.`,
    solution: workedSolution(problem),
  };
}
