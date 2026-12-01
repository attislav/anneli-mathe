import assert from "node:assert/strict";
import {tareScale,tareSteps,scaleReading,secondWeighing} from "../src/game/tareScale";
import {makeLabTask} from "../src/game/lab";
import {findNode} from "../src/game/worlds";
import {ratingTitle} from "../src/game/personalPractice";

assert.equal(makeLabTask("tareScale").skillId,"taraWiegen");
assert.ok(findNode("klasse3-kuechenwaage",3)?.node.skills.includes("taraWiegen"));
assert.match(ratingTitle("taraWiegen"),/tarieren/);
const seen=new Set(),misleading=new Set();
for(const level of [1,2,3,4,5] as const)for(let i=0;i<200;i++){
  const t=tareScale(level);
  const increments=tareSteps(level);
  let balance=t.portion;
  for(const amount of increments)balance%=amount;
  assert.equal(balance,0);
  assert.ok(t.bowls[0]<t.bowls[1]);
  for(const chosen of [0,1] as const){
    const empty=t.bowls[chosen],gross=scaleReading(empty,t.portion,false);
    assert.equal(scaleReading(empty,0,true),0);
    assert.equal(scaleReading(empty,t.portion,true),t.portion);
    assert.equal(gross-t.portion,empty);
    const second=secondWeighing(t,chosen);
    assert.equal(second.full-t.bowls[second.other],second.contents);
    assert.equal(Math.sign(second.contents-t.portion),second.comparison);
    assert.ok(second.contents>0 && second.full<=1000);
    seen.add(second.comparison);
    if(Math.sign(second.full-gross)!==second.comparison)misleading.add(chosen);
  }
}
assert.deepEqual(seen,new Set([-1,0,1]));
assert.deepEqual(misleading,new Set([0,1]));
console.log("Küchenwaage: Abwiegen mit und ohne Tara, beide Schüsseln, erreichbare Portionen, Gleichstand und täuschende Bruttogewichte geprüft.");
