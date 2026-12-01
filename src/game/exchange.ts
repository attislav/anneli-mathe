import { fmtMoney } from "./money";
import { randInt } from "./random";
import type { CoinExchangeTask, Level } from "./types";

export type CoinRoll = { value: number; count: number };

export function bestExchange(target: number, stock: CoinRoll[]): number[] | null {
  const best = new Map<number, number[]>([[0, []]]);
  for (const { value, count } of stock) {
    for (let copy = 0; copy < count; copy++) {
      for (let sum = target; sum >= value; sum--) {
        const previous = best.get(sum - value);
        const saved = best.get(sum);
        if (previous && (!saved || previous.length + 1 < saved.length)) best.set(sum, [...previous, value]);
      }
    }
  }
  return best.get(target) ?? null;
}

export function exchangeHint(target: number, stock: CoinRoll[], selected: number[], shortest: boolean) {
  const counts = new Map<number, number>();
  for (const value of selected) counts.set(value, (counts.get(value) ?? 0) + 1);
  for (const [value, count] of counts) {
    if (count > (stock.find(roll => roll.value === value)?.count ?? 0)) return "Schau nach, wie viele Münzen im Fach liegen.";
  }
  const total = selected.reduce((a, b) => a + b, 0);
  if (total < target) return `Es fehlen noch ${fmtMoney(target - total)}.`;
  if (total > target) return `Du hast ${fmtMoney(total - target)} zu viel herausgelegt.`;
  if (!shortest && !selected.includes(stock[stock.length - 1].value)) return `Verwende beim ersten Tausch auch eine Münze mit dem Wert ${fmtMoney(stock[stock.length - 1].value)}.`;
  if (shortest && selected.length !== bestExchange(target, stock)?.length) return "Der Betrag stimmt. Kannst du mehrere kleine Münzen durch eine größere ersetzen?";
  return null;
}

export function exchange(level: Level): Omit<CoinExchangeTask, "id" | "skillId" | "level"> {
  const unit = level <= 2 ? 1 : 10;
  const units = randInt(level === 1 ? 6 : 8, 8 + level * 2);
  const target = units * unit;
  const stock = [
    { value: unit, count: randInt(3, 5) },
    { value: 2 * unit, count: Math.floor(units / 2) },
    { value: 5 * unit, count: randInt(1, Math.floor(units / 5)) },
  ];
  const first = [5 * unit, ...bestExchange(target - 5 * unit, stock.slice(0, -1))!];
  const last = bestExchange(target, stock.slice(0, -1))!;
  const show = (coins: number[]) => coins.map(fmtMoney).join(" + ");
  return { format: "coin-exchange", target, stock, question: `Wechsle ${fmtMoney(target)} an der Klassenkasse.`,
    hint: "Der Wert soll gleich bleiben. Achte beim Tauschen auf den Vorrat in jedem Fach.",
    solution: `Mit allen Fächern geht zum Beispiel ${show(first)}. Ohne die größte Münze geht es mit ${last.length} Münzen: ${show(last)}.` };
}
