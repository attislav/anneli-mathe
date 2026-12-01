import { useState } from "react";
import { exchangeHint } from "@/game/exchange";
import { fmtMoney } from "@/game/money";
import type { CoinExchangeTask } from "@/game/types";
import { MoneyPiece } from "@/ui/Money";
import { Button } from "@/ui/Button";
import type { FormatProps } from "./formats";

export function CoinExchange({ task, status, onAnswer }: FormatProps<CoinExchangeTask>) {
  const [first, setFirst] = useState<number[] | null>(null);
  const [coins, setCoins] = useState<number[]>([]);
  const stock = first ? task.stock.slice(0, -1) : task.stock;
  const largest = task.stock[task.stock.length - 1].value;
  const sum = coins.reduce((a, b) => a + b, 0);
  const locked = status !== "ask";

  function check() {
    if (locked) return;
    const hint = exchangeHint(task.target, stock, coins, first !== null);
    if (hint) onAnswer(false, hint);
    else if (first) onAnswer(true);
    else {
      setFirst(coins);
      setCoins([]);
    }
  }

  if (status === "reveal") return <p className="rounded-xl bg-sky-light p-3">{task.solution}</p>;
  return <section className="grid gap-3">
    {first && <p className="rounded-xl bg-leaf-light p-2">Dein erster Tausch: {first.map(fmtMoney).join(" + ")} = {fmtMoney(task.target)}.</p>}
    <p>{first
      ? `Dein erster Tausch liegt wieder in der Kasse. Das Fach für ${fmtMoney(largest)} ist jetzt zu. Lege denselben Betrag mit so wenigen Münzen wie möglich.`
      : `Gib genau ${fmtMoney(task.target)} heraus. Verwende mindestens eine Münze mit dem Wert ${fmtMoney(largest)}.`}</p>
    <fieldset disabled={locked}><legend className="mb-1 font-bold">In der Kasse</legend>
      <div className="flex flex-wrap gap-2">{stock.map(({ value, count }) => {
        const left = count - coins.filter(c => c === value).length;
        return <button key={value} type="button" aria-label={`${fmtMoney(value)} herausnehmen, noch ${left}`} disabled={!left}
          className="flex min-w-20 flex-col items-center rounded-xl bg-coin-light p-2 disabled:opacity-50"
          onClick={() => setCoins([...coins, value])}>
          <MoneyPiece value={value} size={44}/><span>noch {left}</span>
        </button>;
      })}</div>
    </fieldset>
    <fieldset disabled={locked} className="rounded-xl border-2 border-dashed p-3">
      <legend className="font-bold">Herausgelegt</legend>
      <div className="flex flex-wrap gap-1">{coins.map((value, i) =>
        <button type="button" key={i} aria-label={`${fmtMoney(value)} zurücklegen`} className="min-h-11 min-w-11"
          onClick={() => setCoins(coins.filter((_, n) => n !== i))}><MoneyPiece value={value} size={38}/></button>)}</div>
      <p aria-live="polite">{coins.length === 1 ? "1 Münze" : `${coins.length} Münzen`} · {fmtMoney(sum)}</p>
      {coins.length > 0 && !locked && <p className="text-sm">Tippe eine Münze an, um sie zurückzulegen.</p>}
    </fieldset>
    {status === "right" ? <p className="font-bold">Der Betrag stimmt. Mit diesen Münzen geht es am kürzesten!</p>
      : <Button disabled={locked || !coins.length} onClick={check}>Tausch prüfen</Button>}
  </section>;
}
