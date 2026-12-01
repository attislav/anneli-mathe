import assert from "node:assert/strict";
import { cubeLid, cubeNet, foldedFaces, NET_WIDTH } from "../src/game/cubeNet";

// Überlappende Flächen, ein geschlossener Viererring und eine gültige Kreuzform.
const board = (rows: string[]) => rows.flatMap((row,y)=>[...row].flatMap((mark,x)=>mark==="X"?[x+1+(y+1)*NET_WIDTH]:[]));
const floor = 2+2*NET_WIDTH;
const cross = board([".X..","XXXX",".X.."]);
assert.equal(cubeLid(cross,floor),4+2*NET_WIDTH);
assert.equal(cubeLid(board(["XXX","XXX"]),floor),undefined);
assert.equal(cubeLid(board(["X..","X..","XXX","..X"]),floor),undefined);

for (const level of [1,2,3,4,5] as const) {
  for (let trial=0; trial<100; trial++) {
    const task = cubeNet(level);
    const valid = task.choices.filter(place=>cubeLid([...task.pieces,place],task.floor)!==undefined);
    assert.ok(valid.length && valid.length < task.choices.length);
    for (const place of valid) {
      const cells = [...task.pieces,place];
      const lid = cubeLid(cells,task.floor)!;
      assert.equal(cubeLid(cells,lid),task.floor);
      const flat = foldedFaces(cells,task.floor,0);
      assert.ok(flat.every(face=>face.center[2]===0));
      const closed = foldedFaces(cells,task.floor,90);
      assert.ok(Math.abs(closed.find(face=>face.cell===lid)!.center[2]-1)<1e-8);
      assert.ok(closed.every(face=>face.center.every(Number.isFinite)));
    }
  }
}
console.log("Würfelnetze: Klebeplätze, Überdeckungen, gegenüberliegende Flächen und Faltmodell geprüft.");
