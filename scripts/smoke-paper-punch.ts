import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { makeLabTask } from "../src/game/lab";
import { openPunches, paperCells, paperPunch, sameHoles, transferPunches } from "../src/game/paperPunch";
import type { PaperPunchTask } from "../src/game/types";
import { findNode } from "../src/game/worlds";
import { PaperPunch } from "../src/lesson/PaperPunch";

for (const side of [4,6]) {
  const full = Array.from({length:side*side}, (_,i) => i);
  for (const folds of [["links"],["oben"],["links","oben"],["oben","links"]] as PaperPunchTask["folds"][]) {
    const cells = paperCells(side,folds);
    for (const first of cells) for (const second of cells) {
      const own = first === second ? [first] : [first,second];
      for (let steps=0;steps<=folds.length;steps++) {
        const keepFolded = folds.slice(0,folds.length-steps);
        const expected = full.filter(id => {
          const row = Math.floor(id/side), col = id%side;
          if ((keepFolded.includes("oben") && row>=side/2) || (keepFolded.includes("links") && col>=side/2)) return false;
          const foldedRow = folds.includes("oben") ? Math.min(row,side-row-1) : row;
          const foldedCol = folds.includes("links") ? Math.min(col,side-col-1) : col;
          return own.includes(foldedRow*side+foldedCol);
        });
        assert.deepEqual(openPunches(side,folds,own,steps),expected);
        assert.equal(expected.length,own.length*2**steps);
      }
      const target = transferPunches({side,folds,targetPunches:own},[...own].reverse());
      assert.equal(target.length,own.length);
      assert.ok(!sameHoles(own,target) && target.every(id=>cells.includes(id)));
    }
  }
}

for (const level of [1,2,3,4,5] as const) {
  const task = paperPunch(level);
  assert.equal(task.folds.length,level < 3 ? 1 : 2);
  assert.equal(new Set(task.targetPunches).size,task.targetPunches.length);
  assert.ok(task.targetPunches.every(cell=>paperCells(task.side,task.folds).includes(cell)));
}
assert.equal(makeLabTask("paperPunch").skillId,"lochmuster");
assert.ok(findNode("ozean-13",2)?.node.skills.includes("lochmuster"));
const task = {...paperPunch(2),id:"test",skillId:"lochmuster",level:2 as const};
const view = (status:"ask"|"reveal") => renderToStaticMarkup(createElement(PaperPunch,{task,status,onAnswer(){}}));
assert.match(view("ask"),/Dein Papierquadrat/);
assert.doesNotMatch(view("ask"),/Das Wunschmuster/);
assert.match(view("reveal"),/Eine mögliche Lochung/);
console.log("Lochmuster: jede einzelne und doppelte Lochung, beide Faltachsen, Zwischenbilder, Wunschmuster, Labor und Pfad geprüft.");
