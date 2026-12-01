import assert from "node:assert/strict";
import { bandLengths, fractionBands } from "../src/game/fractionBands";

import {makeLabTask} from "../src/game/lab";
import {gradeThreeSkills,rateableForGrade} from "../src/game/parentRatings";
import {personalPlan,personalTask} from "../src/game/personalPractice";
import {emptyState,isNodeOpen} from "../src/game/state";
import {findNode} from "../src/game/worlds";
import {nextTask,startRun} from "../src/lesson/engine";

const node=findNode("klasse3-bruchstreifen",3)!;
assert.equal(node.world.nodes[node.index-1]?.id,"klasse3-rest");
assert.deepEqual(node.node.skills,["bruchstreifen"]);
const save=emptyState();save.grade=3;save.parentRatings.bruchstreifen="practice";
assert.equal(isNodeOpen(save,node.world,node.index),false);
save.nodes["klasse3-rest"]={plays:1,stars:[2,0,0]};
assert.equal(isNodeOpen(save,node.world,node.index),true);
assert.equal(nextTask(startRun(node.node,0,{})).format,"fraction-bands");
assert.equal(makeLabTask("fractionBands").skillId,"bruchstreifen");
assert.ok(gradeThreeSkills.includes("bruchstreifen")&&rateableForGrade(3,"bruchstreifen")&&!rateableForGrade(2,"bruchstreifen"));
assert.equal(personalPlan(save).find(step=>step.role==="Zum Üben")?.skill,"bruchstreifen");
assert.equal(personalTask("bruchstreifen",save).format,"fraction-bands");

for(const level of [1,2,3,4,5] as const) {
  for(let i=0;i<80;i++) {
    const task = {...fractionBands(level),id:"probe",skillId:"bruchstreifen",level};
    for(let own=1;own<task.parts;own++) {
      const {fine,piece,length}=bandLengths(task,own);
      assert.equal(fine*task.parts,own*task.parts*task.factor);
      assert.equal(piece*task.parts,task.centimeters);
      assert.equal(length*task.parts,own*task.centimeters);
      assert.ok(Number.isInteger(length)&&Number.isInteger(piece));
    }
  }
}
console.log("Bruchstreifen: gleiche Anteile und Längen für jede mögliche eigene Wahl geprüft.");
