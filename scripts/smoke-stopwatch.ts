import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { makeLabTask } from "../src/game/lab";
import { rateableForGrade } from "../src/game/parentRatings";
import { clockReading, fasterTeam, readDuration, stopwatch } from "../src/game/stopwatch";
import { findNode } from "../src/game/worlds";
import { Stopwatch } from "../src/lesson/Stopwatch";

for (const level of [1,2,3,4,5] as const) {
  for (let i=0; i<500; i++) {
    const task = stopwatch(level);
    assert.equal(task.runs.length, 2);
    assert.ok(task.runs.some(run => run.finish % 60 < run.split % 60));
    for (const run of task.runs) {
      assert.ok(run.split > 0 && run.finish > run.split);
      assert.equal(readDuration(clockReading(run.finish - run.split)), run.finish - run.split);
    }
    const original = task.runs[task.changed];
    assert.notEqual(task.correctedFinish, original.finish);
    assert.ok(task.correctedFinish > original.split);
  }
}
assert.deepEqual([[75,75],[95,75],[75,120]].map(fasterTeam), ["gleich","luchs","fuchs"]);
assert.equal(readDuration(" 1:15 "), 75);
assert.equal(readDuration("075"), 75);
for (const bad of ["","1:60","1:5","-15","1.5","2min"]) assert.equal(readDuration(bad), null);
assert.equal(makeLabTask("stopwatch").skillId, "stoppzeiten");
assert.ok(findNode("klasse3-stoppuhr",3)?.node.skills.includes("stoppzeiten"));
assert.ok(rateableForGrade(3,"stoppzeiten"));
assert.ok(!rateableForGrade(2,"stoppzeiten"));
const task = {...stopwatch(3), id:"test", level:3 as const, skillId:"stoppzeiten",
  runs:[{split:45,finish:120},{split:110,finish:185}], changed:1, correctedFinish:180};
const view = (status:"ask"|"reveal") => renderToStaticMarkup(createElement(Stopwatch,{task,status,onAnswer(){}}));
assert.doesNotMatch(view("ask"),/Ein Zielwert wurde falsch abgeschrieben/);
assert.match(view("reveal"),/beiden gleich lang/);
assert.match(view("reveal"),/Team Luchs war auf der zweiten Strecke schneller/);
console.log("Stoppuhr-Werkstatt: Überträge, Laufzettel, beide Sieger, Gleichstand, Zeitnotationen und Einstiege geprüft.");
