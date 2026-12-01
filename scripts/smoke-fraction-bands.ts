import assert from "node:assert/strict";
import { bandLengths, fractionBands } from "../src/game/fractionBands";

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
