import { numeric, type GenCtx, type Skill } from "./genkit";
import { randInt } from "./random";

export const stages = [
  { level: 2, name: "Leicht", topic: "Einer", plus: "34 + 5", minus: "48 − 3", color: "bg-leaf-light" },
  { level: 3, name: "Mittel", topic: "Ganze Zehner", plus: "34 + 20", minus: "76 − 30", color: "bg-sun-light" },
  { level: 5, name: "Schwer", topic: "Zehner und Einer", plus: "34 + 25", minus: "78 − 36", color: "bg-grape-light" },
] as const;
export const operations = { plus: "Plus", minus: "Minus", mixed: "Gemischt" };
export type PracticeChoice = { level: typeof stages[number]["level"]; mode: keyof typeof operations };

// Jede Minusaufgabe ist die Umkehrung einer Addition ohne Übertrag.
export function withoutCarry(ctx: GenCtx, mode: PracticeChoice["mode"] = "mixed") {
  const easy = ctx.level <= 2;
  const hard = ctx.level >= 4;
  const tens = easy ? 0 : randInt(1, 8);
  const ones = hard ? randInt(1, 8) : easy ? randInt(1, 9) : 0;
  const base = 10 * randInt(1, 9 - tens) + randInt(hard ? 1 : 0, 9 - ones);
  const step = 10 * tens + ones;
  const plus = mode === "mixed" ? (ctx.position ?? randInt(0, 1)) % 2 === 0 : mode === "plus";
  const start = plus ? base : base + step;
  const answer = plus ? base + step : base;
  const sign = plus ? "+" : "−";
  const middle = start + (plus ? 1 : -1) * tens * 10;
  const term = `${start} ${sign} ${step}`;
  const hint = easy ? `Die Zehner bleiben gleich. Rechne die Einer: ${start % 10} ${sign} ${ones}.`
    : hard ? `Erst die Zehner: ${start} ${sign} ${10*tens} = ${middle}. Jetzt die Einer: ${middle} ${sign} ${ones}.`
    : `Die Einer bleiben gleich. Rechne die Zehner: ${Math.floor(start/10)} ${sign} ${tens}.`;
  return numeric(ctx, term + " = ?", answer, {hint, solution: `${hint} Also: ${term} = ${answer}.`});
}

export const noCarrySkill: Skill = {
  id: "ohneUebergang", world: "strand", title: "Plus und Minus bis 100 ohne Zehnerübergang",
  gen: ctx => withoutCarry(ctx),
};
