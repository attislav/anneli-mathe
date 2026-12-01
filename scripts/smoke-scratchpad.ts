import assert from "node:assert/strict";
import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {Scratchpad} from "../src/lesson/Scratchpad";
import {movePlaces,placeTotal,type PlaceCounts} from "../src/lesson/scratchMaterial";

const fresh:PlaceCounts=[0,0,0];
for(let n=0;n<=1000;n++){
  const regular:PlaceCounts=[n%10,Math.floor(n/10)%10,Math.floor(n/100)];
  assert.equal(placeTotal(regular),n);
  for(const lower of [0,1] as const){
    const changed=movePlaces(regular,{kind:"unbundle",lower});
    assert.equal(!!changed,regular[lower+1]>0);
    if(changed){
      assert.equal(placeTotal(changed),n);
      assert.deepEqual(movePlaces(changed,{kind:"bundle",lower}),regular);
    }
  }
  for(const place of [0,1,2] as const){
    const plus=movePlaces(regular,{kind:"add",place});
    assert.equal(!!plus,n+10**place<=1000);
    if(plus)assert.deepEqual(movePlaces(plus,{kind:"remove",place}),regular);
  }
}
assert.equal(movePlaces(fresh,{kind:"bundle",lower:0}),null);
assert.equal(movePlaces(fresh,{kind:"remove",place:0}),null);
assert.deepEqual(fresh,[0,0,0]);
const html=renderToStaticMarkup(createElement(Scratchpad));
assert.match(html,/Rechenblatt öffnen/);
assert.ok(!html.includes("<textarea")&&!html.includes("Plättchenfarbe"));
console.log("Rechenblatt: Tauschen und Rücktausch für 0 bis 1000, Grenzen und eingeklappter Aufgabenstart geprüft.");
