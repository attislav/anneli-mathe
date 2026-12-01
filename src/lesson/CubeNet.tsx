import { useState } from "react";
import { cubeLid, foldedFaces, NET_WIDTH, squareName } from "@/game/cubeNet";
import type { CubeNetTask } from "@/game/types";
import { Button } from "@/ui/Button";
import type { FormatProps } from "./formats";

function FoldModel({ cells, floor, lid }: { cells: number[]; floor: number; lid: number }) {
  const [degrees, setDegrees] = useState(0);
  const project = ([x,y,z]: number[]) => [48*(x-0.55*y), 48*(0.33*x+0.45*y-0.9*z)];
  const faces = foldedFaces(cells, floor, degrees).map(face => ({
    cell: face.cell, number: cells.indexOf(face.cell)+1, label: project(face.center),
    depth: face.center[0]*0.495 + face.center[1]*0.9 + face.center[2]*0.6315,
    corners: [[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v]) =>
      project(face.center.map((axis,i)=>axis+(u*face.across[i]+v*face.down[i])/2))),
  })).sort((a,b)=>a.depth-b.depth);
  const points = faces.flatMap(f => f.corners);
  const xs=points.map(p=>p[0]), ys=points.map(p=>p[1]);
  const minX=Math.min(...xs)-8, minY=Math.min(...ys)-8;
  return <section className="rounded-xl bg-sky-light p-3">
    <h3 className="font-bold">Falte deinen Würfel</h3>
    <svg viewBox={`${minX} ${minY} ${Math.max(...xs)+8-minX} ${Math.max(...ys)+8-minY}`}
      className="mx-auto h-40 w-full" role="img" aria-label={`Faltung um ${degrees} Grad. Boden ${cells.indexOf(floor)+1}, Deckel ${cells.indexOf(lid)+1}.`}>
      {faces.map(f=><g key={f.cell}>
        <polygon points={f.corners.map(p=>p.join(",")).join(" ")} stroke="#322754" strokeWidth="1.6"
          fill={f.cell===floor?"#FFD23F":f.cell===lid?"#94DBB3":"#E8DBFF"}/>
        <text x={f.label[0]} y={f.label[1]} dy="0.35em" textAnchor="middle" fill="#26184b" fontSize="10" fontWeight="bold">{f.number}</text>
      </g>)}
    </svg>
    <div className="flex flex-wrap gap-2" aria-label="Faltung">
      {[[0,"Flach"],[45,"Halb gefaltet"],[90,"Geschlossen"]].map(([value,label]) =>
        <button type="button" key={value} aria-pressed={degrees===value}
          className={"min-h-11 rounded-xl border px-2 "+(degrees===value?"bg-grape text-white":"bg-white")}
          onClick={()=>setDegrees(Number(value))}>{label}</button>)}
    </div>
  </section>;
}

export function CubeNet({ task, status, onAnswer }: FormatProps<CubeNetTask>) {
  const [patch,setPatch] = useState<number | null>(null);
  const [attached,setAttached] = useState(false);
  const [guess,setGuess] = useState<number | null>(null);
  const solved = status === "right" || status === "reveal";
  const locked = status !== "ask";
  const alternative = task.choices.find(cell => cubeLid([...task.pieces,cell],task.floor) !== undefined)!;
  const actual = solved && (!attached || patch===null) ? alternative : patch;
  const cells = actual !== null ? [...task.pieces,actual] : task.pieces;
  const lid = actual === null ? undefined : cubeLid(cells,task.floor);
  const footprint = attached || solved ? cells : [...task.pieces,...task.choices];
  const minX=Math.min(...footprint.map(c=>c%NET_WIDTH)), maxX=Math.max(...footprint.map(c=>c%NET_WIDTH));
  const minY=Math.min(...footprint.map(c=>Math.floor(c/NET_WIDTH))), maxY=Math.max(...footprint.map(c=>Math.floor(c/NET_WIDTH)));
  const floorNumber = task.pieces.indexOf(task.floor)+1;

  function check() {
    if (locked) return;
    if (!attached) {
      if (lid === undefined) onAnswer(false,"Beim Falten kommen zwei Quadrate auf dieselbe Seite. Probiere einen anderen Klebeplatz.");
      else setAttached(true);
    } else if (guess !== lid) onAnswer(false,`Stell Quadrat ${floorNumber} auf den Tisch. Welche Fläche verschließt die Schachtel oben?`);
    else onAnswer(true);
  }
  return <section className="grid gap-3">
    <p>{solved ? "So passen die sechs Flächen zusammen." : attached
      ? `Quadrat ${floorNumber} ist der Boden. Welches Quadrat wird der Deckel?`
      : "Tippe auf einen gestrichelten Platz für Quadrat 6. Beim Falten soll jede Seite genau einmal bedeckt sein."}</p>
    <p className="sr-only">Die Spalten heißen A bis G von links nach rechts. Die Reihen zählen von oben nach unten.
      {cells.map((c,i)=>` Quadrat ${i+1} auf ${squareName(c)}${c===task.floor?", Boden":""}.`).join("")}</p>
    <div className="mx-auto grid w-full max-w-sm gap-0.5"
      style={{gridTemplateColumns:`repeat(${maxX-minX+1}, minmax(0,1fr))`}}>
      {Array.from({length:(maxX-minX+1)*(maxY-minY+1)},(_,i)=>{
        const c = minX + i%(maxX-minX+1) + NET_WIDTH*(minY+Math.floor(i/(maxX-minX+1)));
        const n = cells.indexOf(c)+1;
        const place = !attached && !solved && task.choices.includes(c);
        const selectable = place || (attached && !solved && n>0 && c!==task.floor);
        if (!n && !place) return <span aria-hidden="true" key={c}/>;
        const selected = place ? patch===c : guess===c;
        const label = n ? `Quadrat ${n} auf ${squareName(c)}${c===task.floor?", Boden":""}` : `Klebeplatz ${squareName(c)}`;
        const style = "aspect-square flex min-h-9 flex-col items-center justify-center rounded-md border-2 font-bold "+
          (place?"border-dashed ":"border-solid ")+(selected?"border-grape bg-grape-light":c===task.floor?"border-coin-dark bg-sun-light":"border-grape bg-white");
        const content = <><span>{n||squareName(c)}</span>{c===task.floor && <small>Boden</small>}</>;
        return selectable ? <button type="button" key={c} aria-label={place?`Klebeplatz ${squareName(c)}`:label}
          disabled={locked} aria-pressed={selected} className={style}
          onClick={()=>place?setPatch(c):setGuess(c)}>{content}</button>
          : <span className={style} key={c} aria-label={label}>{content}</span>;
      })}
    </div>
    {solved && lid!==undefined ? <>
      <p className="font-bold">Quadrat 6 liegt auf {squareName(cells[5])}. Boden {floorNumber} und Deckel {cells.indexOf(lid)+1} liegen sich gegenüber.</p>
      <FoldModel cells={cells} floor={task.floor} lid={lid}/>
    </> : <Button disabled={locked || (attached ? guess===null : patch===null)} onClick={check}>
      {attached ? "Deckel prüfen" : "Klebeplatz prüfen"}
    </Button>}
  </section>;
}
