import { pick, randInt, shuffle } from "./random";
import type { CubeNetTask, Level } from "./types";

// Seven columns leave a one-square margin around the longest pentomino.
export const NET_WIDTH = 7;
export const squareName = (cell: number) => String.fromCharCode(65 + cell % NET_WIDTH) + (1 + Math.floor(cell / NET_WIDTH));
type Vector = [number, number, number];
type Face = { cell: number; center: Vector; across: Vector; down: Vector; normal: Vector };
const mix = (a: Vector, ka: number, b: Vector, kb: number): Vector =>
  [a[0]*ka+b[0]*kb, a[1]*ka+b[1]*kb, a[2]*ka+b[2]*kb];
const directions = [1, NET_WIDTH, -1, -NET_WIDTH];

export function foldedFaces(cells: number[], floor: number, degrees: number): Face[] {
  const faces: Face[] = [{ cell: floor, center:[0,0,0], across:[1,0,0], down:[0,1,0], normal:[0,0,1] }];
  const angle = degrees * Math.PI / 180;
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const visited = new Set([floor]);
  for (const face of faces) {
    for (const step of directions) {
      const cell = face.cell + step;
      if (visited.has(cell) || !cells.includes(cell) || Math.abs(cell % NET_WIDTH - face.cell % NET_WIDTH) > 1) continue;
      visited.add(cell);
      const horizontal = Math.abs(step) === 1;
      const axis = horizontal ? face.across : face.down;
      const sign = Math.sign(step);
      const rotated = mix(axis, cos, face.normal, sign * sin);
      const offset = mix(axis, sign / 2, rotated, sign / 2);
      faces.push({ cell, center: mix(face.center, 1, offset, 1),
        across: horizontal ? rotated : face.across, down: horizontal ? face.down : rotated,
        normal: mix(face.normal, cos, axis, -sign * sin) });
    }
  }
  return faces;
}

export function cubeLid(cells: number[], floor: number): number | undefined {
  if (cells.length !== 6 || new Set(cells).size !== 6 || !cells.includes(floor)) return;
  const edges = cells.reduce((n, c) => n + Number(c % NET_WIDTH < NET_WIDTH-1 && cells.includes(c+1)) + Number(cells.includes(c+NET_WIDTH)), 0);
  if (edges !== 5) return;
  const faces = foldedFaces(cells, floor, 90);
  const directions = new Set(faces.map(face => face.normal.map(x => Math.round(x)).join(",")));
  if (directions.size === 6) return faces.find(face => face.normal[2] < -0.99)?.cell;
}

const patterns = [
  [".X..","XXXX",".X.."], ["XX.",".X.",".XX",".X."], ["X...","XXXX","X..."],
  ["X...", "XXXX", "...X"], ["X..","XX.",".XX","..X"], ["X..","X..","XX.",".X.",".X."],
];

function transform(pattern: string[]) {
  const rotation = randInt(0, 3), flip = pick([1, -1]);
  const points = pattern.flatMap((row, y) => [...row].flatMap((mark, x) => {
    if (mark !== "X") return [];
    let a = x * flip, b = y;
    for (let i=0; i<rotation; i++) [a,b]=[-b,a];
    return [[a,b]];
  }));
  const minX = Math.min(...points.map(p => p[0])), minY = Math.min(...points.map(p => p[1]));
  return points.map(([x,y]) => x-minX+1 + NET_WIDTH*(y-minY+1)).sort((a,b)=>a-b);
}

export function cubeNet(level: Level): Omit<CubeNetTask, "id" | "skillId" | "level"> {
  const full = transform(pick(patterns.slice(0, level+1)));
  const leaves = full.filter(c => directions.filter(d => full.includes(c+d)).length===1);
  const removed = pick(leaves);
  const pieces = full.filter(c => c !== removed);
  const floor = pick(pieces);
  const possible = [...new Set(pieces.flatMap(c => directions.map(d=>c+d)))].filter(c=>!pieces.includes(c));
  const valid = possible.filter(c => cubeLid([...pieces,c],floor) !== undefined);
  const invalid = shuffle(possible.filter(c => !valid.includes(c)));
  const choices = [...valid, ...invalid.slice(0, level <= 2 ? 2 : 4)].sort((a,b)=>a-b);
  return { format:"cube-net", pieces, floor, choices,
    question:"Wo kannst du das sechste Quadrat ankleben?",
    hint:"Stell dir vor, du klappst die Flächen am Boden hoch. Jede Seite des Würfels braucht genau ein Quadrat.",
    solution:"Im Netz siehst du einen passenden Klebeplatz. Falte die Seiten hoch: Das Quadrat gegenüber vom Boden wird zum Deckel." };
}
