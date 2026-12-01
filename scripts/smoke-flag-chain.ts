import assert from "node:assert/strict";
import {flagChain,flagFits,flagSeats,matchingFlags,type FlagClue} from "../src/game/flagChain";
import {makeLabTask} from "../src/game/lab";
import {findNode} from "../src/game/worlds";

function independent(order:number[],card:FlagClue){
  if(card.kind==="seat")return order[card.seat]===card.a;
  const first=order.indexOf(card.a),second=order.indexOf(card.b);
  if(card.kind==="apart")return first+1!==second&&second+1!==first;
  return card.kind==="next"?order[first+1]===card.b:order.slice(first+1).includes(card.b);
}
function orders(n:number){
  const found:number[][]=[];
  for(let code=0;code<n**n;code++){
    const order=Array.from({length:n},(_,i)=>Math.floor(code/n**i)%n);
    if(new Set(order).size===n)found.push(order);
  }
  return found;
}
assert.ok(findNode("detektiv-14",2)?.node.skills.includes("wimpelOrdnen"));
assert.equal(makeLabTask("flagChain").skillId,"wimpelOrdnen");
let several=false,interiorMissing=false;
for(const level of [1,2,3,4,5] as const)for(let i=0;i<120;i++){
  const t=flagChain(level),size=t.names.length,all=orders(size);
  const clues=[...t.retained,t.removed];
  const matches=(rules:FlagClue[])=>all.filter(order=>rules.every(c=>independent(order,c)));
  for(const rules of [clues,t.retained]){
    const byGame=matchingFlags(size,rules).map(o=>o.join()).sort();
    assert.deepEqual(byGame,matches(rules).map(o=>o.join()).sort());
  }
  const first=matches(clues),newOrders=matches(t.retained);
  const now=flagSeats(newOrders,t.focus),before=flagSeats(first,t.focus);
  assert.ok(first.length>0 && now.length>before.length && now.length<size);
  assert.ok(!clues.every(c=>flagFits(t.start,c)));
  for(const pos of now)assert.ok(newOrders.some(o=>o[pos]===t.focus));
  several ||= first.length>1;
  interiorMissing ||= now.includes(0)&&now.includes(size-1)&&now.length<size;
}
assert.ok(several&&interiorMissing);
console.log("Wimpelkette: unabhängige Vollsuche, mehrere gültige Anfangsketten, echte neue Plätze, Rand- und Innenpositionen sowie Pfad geprüft.");
