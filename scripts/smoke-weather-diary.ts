import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { weatherDiary, compareDays, weatherDays } from "../src/game/weatherDiary";
import { WeatherDiary } from "../src/lesson/WeatherDiary";
import { findNode } from "../src/game/worlds";
import { makeLabTask } from "../src/game/lab";
import { taskContentKey } from "../src/game/practice";
import type { WeatherTask } from "../src/game/types";

assert.deepEqual(findNode("klasse3-wetter",3)?.node.skills,["wetterdaten"]);
assert.equal(makeLabTask("weatherDiary").skillId,"wetterdaten");
const directions=new Set();
const comparisons=new Set<boolean>();
let smallerMorning=false;
for(const level of [1,2,3,4,5] as const)for(let i=0;i<200;i++){
  const t=weatherDiary(level);
  const a=compareDays(t.days);
  comparisons.add(a.warmest===a.strongest);
  if(t.days.some(day=>day.morning<t.days[a.strongest].morning))smallerMorning=true;
  assert.equal(t.days.length,3);
  assert.equal(t.days.filter(d=>d.noon===t.days[a.warmest].noon).length,1);
  assert.equal(a.changes.filter(x=>x===Math.max(...a.changes)).length,1);
  assert.ok(a.changes.some(x=>x<=0));
  const recovered=t.thursdayNoon-t.thursdayChange;
  assert.ok(recovered>=0 && recovered<=30 && t.thursdayNoon>=0 && t.thursdayNoon<=30);
  directions.add(Math.sign(t.thursdayChange));
}
assert.deepEqual(directions,new Set([-1,1]));
assert.deepEqual(comparisons,new Set([true,false]));
assert.ok(smallerMorning);
const task:WeatherTask={...weatherDiary(4),id:"w1",skillId:"wetterdaten",level:4,
  days:[{morning:5,noon:15},{morning:17,noon:20},{morning:15,noon:12}],thursdayNoon:12,thursdayChange:-4};
assert.deepEqual(compareDays(task.days),{warmest:1,strongest:0,changes:[10,3,-3]});
assert.notEqual(taskContentKey(task),taskContentKey({...task,thursdayChange:4}));
for(const change of [-4,4]){
  const html=renderToStaticMarkup(createElement(WeatherDiary,{task:{...task,thursdayChange:change},status:"reveal",onAnswer(){}}));
  assert.ok(html.includes(weatherDays[0]) && html.includes(weatherDays[1]));
  assert.match(html,new RegExp((12-change)+" Grad Celsius"));
  assert.ok(html.includes(change>0?"Erwärmung":"Abkühlung"));
}
console.log("Wettertagebuch: 1.000 Messreihen, eindeutige Vergleiche, Erwärmung, Abkühlung, Auflösung und Pfad geprüft.");
