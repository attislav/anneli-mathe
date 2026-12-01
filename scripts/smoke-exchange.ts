import assert from "node:assert/strict";
import { bestExchange, exchange, exchangeHint, type CoinRoll } from "../src/game/exchange";

function combinations(stock: CoinRoll[], target: number): number[][] {
  if (!stock.length) return target === 0 ? [[]] : [];
  const [roll, ...remaining] = stock;
  const result: number[][] = [];
  for (let count = 0; count <= roll.count && count * roll.value <= target; count++) {
    for (const suffix of combinations(remaining, target - count * roll.value)) {
      result.push([...Array<number>(count).fill(roll.value), ...suffix]);
    }
  }
  return result;
}

for (const level of [1, 2, 3, 4, 5] as const) {
  for (let trial = 0; trial < 100; trial++) {
    const { target, stock } = exchange(level);
    const reduced = stock.slice(0, -1);
    const before = combinations(stock, target);
    const after = combinations(reduced, target);
    assert.ok(before.some(coins => !exchangeHint(target, stock, coins, false)));
    assert.ok(after.length > 1);
    const min = Math.min(...after.map(coins => coins.length));
    assert.equal(bestExchange(target, reduced)?.length, min);
    for (const change of after) assert.equal(exchangeHint(target, reduced, change, true) === null, change.length === min);
    assert.ok(exchangeHint(target, reduced, [target], true));
  }
}
assert.equal(bestExchange(9, [{value:5,count:1}]), null);
console.log("Wechselkasse: Vorrat, Gleichwertigkeit und alle kürzesten Lösungen geprüft.");
