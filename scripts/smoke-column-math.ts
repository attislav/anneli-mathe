import assert from "node:assert/strict";
import { columnMath, digitAt, donorFor, placesFor, unbundle, writtenColumns } from "../src/game/columnMath";
import { findNode } from "../src/game/worlds";

function subtract(top:number,bottom:number) {
  const count=placesFor(top,bottom,true);
  let stock=Array.from({length:count},(_,i)=>digitAt(top,i));
  const swaps: number[] = [];
  let result=0;
  for(let i=0;i<count;i++) {
    const need = digitAt(bottom,i);
    for(let d=donorFor(stock,i,need); d>=0; d=donorFor(stock,i,need)) {
      assert.ok(d>i && stock[d]>0);
      swaps.push(d);
      stock=unbundle(stock,d);
      assert.equal(stock.reduce((sum,n,p)=>sum+n*10**p,0),top);
    }
    assert.ok(stock[i]>=need);
    result+=(stock[i]-need)*10**i;
  }
  assert.equal(result,top-bottom);
  return swaps;
}

assert.deepEqual(subtract(1000,1),[3,2,1]);
assert.deepEqual(subtract(402,178),[2,1]);
assert.deepEqual(subtract(608,408),[]);
for(const level of [1,2,3,4,5] as const) {
  for(let n=0;n<200;n++) {
    const minus=n%2===0;
    const task=columnMath(level,minus);
    const {top,bottom}=task;
    assert.ok(top>0 && bottom>0 && Math.max(top,bottom)<=1000);
    if(minus) subtract(top,bottom);
    else {
      assert.ok(top+bottom<=1000);
      const count=placesFor(top,bottom,false);
      let actual=0, carry=0;
      for(let i=0;i<count;i++) {
        const sum=digitAt(top,i)+digitAt(bottom,i)+carry;
        actual+=(sum%10)*10**i; carry=Math.floor(sum/10);
      }
      assert.equal(actual,top+bottom); assert.equal(carry,0);
    }
    const steps=writtenColumns(top,bottom,minus);
    assert.ok(steps.every(s=>!s.includes("undefined")&&!s.includes("NaN")));
    assert.ok(task.solution.endsWith(`= ${minus?top-bottom:top+bottom}.`));
  }
}
assert.deepEqual(findNode("klasse3-spalten-plus",3)?.node.skills,["spaltenPlus"]);
assert.deepEqual(findNode("klasse3-spalten-minus",3)?.node.skills,["spaltenMinus"]);
console.log("Schriftliche Verfahren: Ausrichtung, Stellenwerte, Überträge und Entbündeln bis 1000 geprüft.");
