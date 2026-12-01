import { pick, randInt } from "./random";
import type { Level, ProductTask } from "./types";

export type ProductProblem = { twoDigit: number; factor: number; divide: boolean };

export function productParts({twoDigit, factor, divide}: ProductProblem) {
  const ones = twoDigit % 10;
  return [twoDigit - ones, ones].map(number => ({
    given: divide ? number * factor : number,
    expected: divide ? number : number * factor,
  }));
}

export function productValues(problem: ProductProblem) {
  const {twoDigit, factor, divide} = problem;
  const product = twoDigit * factor;
  const given = divide ? product : twoDigit;
  const result = divide ? twoDigit : product;
  const operation = divide ? ":" : "·";
  const inverse = divide ? "·" : ":";
  return {given, result, operation, inverse};
}

export function productMaterial(problem: ProductProblem): Omit<ProductTask, "id" | "skillId" | "level"> {
  const {given, result, operation, inverse} = productValues(problem);
  const {factor, divide} = problem;
  const parts = productParts(problem);
  const partials = parts.map(p => `${p.given} ${operation} ${factor} = ${p.expected}`).join(". ");
  return {...problem, format:"product-steps",
    question: `Rechne ${given} ${operation} ${factor} in zwei Teilen.`,
    hint: divide
      ? `Teile beide Mengen durch ${factor}. Lege die Ergebnisse zusammen. Prüfe mit der Malaufgabe.`
      : `Rechne die Zehner mal ${factor} und die Einer mal ${factor}. Zähle beide Ergebnisse zusammen.`,
    solution: `${partials}. ${parts[0].expected} + ${parts[1].expected} = ${result}. Probe: ${result} ${inverse} ${factor} = ${given}.`,
  };
}

export function productSteps(level: Level, divide: boolean) {
  const tens = randInt(1, [2,3,5,7,9][level-1]);
  const ones = randInt(1, level === 1 ? 4 : 9);
  const factor = level === 1 ? pick([2,3]) : level === 2 ? pick([2,3,4,5]) : randInt(level >= 4 ? 4 : 2, 9);
  return productMaterial({twoDigit: tens * 10 + ones, factor, divide});
}

export function productTransfer(previous: ProductTask) {
  // Tausche nur die Einer. Die Zehnerrechnung bleibt als Anker auch bei 99 erhalten.
  const ones = previous.twoDigit % 10;
  const nextOnes = ones === 1 ? 2 : ones - 1;
  const next = productMaterial({...previous, twoDigit:previous.twoDigit - ones + nextOnes});
  const {given, operation, result} = productValues(next);
  const [first,second] = productParts(next);
  return {format:"input" as const, question:"Rechne mit den neuen Zahlen. Nutze wieder zwei Teile.",
    term:`${given} ${operation} ${next.factor} = ?`, answer:result,
    hint:`Zerlege ${given} in ${first.given} und ${second.given}. ${next.hint}`, solution:next.solution};
}
