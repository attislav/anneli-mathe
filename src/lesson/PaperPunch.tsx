import { Fragment, useState } from "react";
import { openPunches, paperCells, sameHoles, transferPunches } from "@/game/paperPunch";
import type { PaperPunchTask } from "@/game/types";
import { Button } from "@/ui/Button";
import type { FormatProps } from "./formats";

type Folds = PaperPunchTask["folds"];
const letter = (column: number) => String.fromCharCode(65 + column);
const foldInstruction = { links:"Falte die rechte Hälfte nach links.", oben:"Falte die untere Hälfte nach oben." };
const opening = { links:"Nach rechts aufklappen", oben:"Nach unten aufklappen" };

function Paper({ title, side, folded, creases, holes, onToggle, disabled }: {
  title: string; side: number; folded: Folds; creases: Folds; holes: number[];
  onToggle?: (id: number) => void; disabled?: boolean;
}) {
  const cells = paperCells(side, folded);
  const width = folded.includes("links") ? side/2 : side;
  return <figure className="grid gap-1">
    <figcaption className="font-bold">{title}</figcaption>
    <div className="grid max-w-full" style={{gridTemplateColumns:`1.5rem repeat(${width}, minmax(0, 2.8rem))`}}>
      <span aria-hidden="true"/>{Array.from({length:width}, (_,column) =>
        <span key={column} aria-hidden="true" className="text-center font-bold">{letter(column)}</span>)}
      {cells.map(id => {
        const row = Math.floor(id/side), col = id%side;
        const chosen = holes.includes(id);
        const label = `Feld ${letter(col)}${row+1}`;
        const classes = "grid min-h-11 place-items-center border border-ink/40 text-xl " +
          (chosen ? "bg-grape text-white" : "bg-white text-ink/40") +
          (creases.includes("links") && col === side/2 && !folded.includes("links") ? " border-l-[3px] border-l-dashed border-l-ink" : "") +
          (creases.includes("oben") && row === side/2 && !folded.includes("oben") ? " border-t-[3px] border-t-dashed border-t-ink" : "");
        return <Fragment key={id}>{col === 0 && <span aria-hidden="true" className="grid place-items-center font-bold">{row+1}</span>}
          {onToggle ? <button type="button" className={classes} aria-label={label} aria-pressed={chosen}
            disabled={disabled} onClick={() => onToggle(id)}>{chosen ? "●" : "·"}</button> :
            <span className={classes} role="img" aria-label={`${label}: ${chosen ? "Loch" : "leer"}`}>{chosen ? "●" : "·"}</span>}
        </Fragment>;
      })}
    </div>
  </figure>;
}

function toggle(current: number[], id: number) {
  return current.includes(id) ? current.filter(cell => cell !== id) : [...current, id];
}

export function PaperPunch({ task, status, onAnswer }: FormatProps<PaperPunchTask>) {
  const [stage,setStage] = useState<"fold"|"punch"|"predict"|"open"|"transfer">("fold");
  const [foldedCount,setFoldedCount] = useState(0);
  const [own,setOwn] = useState<number[]>([]);
  const [guess,setGuess] = useState<number[]>([]);
  const [rebuild,setRebuild] = useState<number[]>([]);
  const [steps,setSteps] = useState(0);
  const [notice,setNotice] = useState("");
  const finished = status === "right" || status === "reveal";
  const locked = status !== "ask";
  const chosen = own.length ? own : [0];
  const target = transferPunches(task,chosen);
  const full = openPunches(task.side,task.folds,chosen);
  const goal = openPunches(task.side,task.folds,target);
  const paper = {side:task.side, creases:task.folds};
  function stamp(id: number) {
    if (own.length >= 2 && !own.includes(id)) {
      setNotice("Zwei Lochungen reichen. Tippe auf ein gesetztes Loch, um es zu versetzen."); return;
    }
    setOwn(toggle(own,id)); setNotice("");
  }
  function predict() {
    if (!sameHoles(guess,full)) {
      onAnswer(false,"Lass deine ursprünglichen Löcher liegen und spiegle jedes an der Faltkante. Prüfe, ob ein Loch fehlt oder eines zu viel ist."); return;
    }
    setStage("open");
  }
  function checkTransfer() {
    if (sameHoles(openPunches(task.side,task.folds,rebuild),goal)) onAnswer(true);
    else onAnswer(false,"Suche auf dem Wunschblatt die Löcher an den Feldadressen, die du auch auf dem gefalteten Blatt findest. Genau dort muss der Locher ansetzen.");
  }
  const transfer = stage === "transfer";
  return <section className="grid gap-3">
    <p>{task.folds.map(f => foldInstruction[f]).join(" ")} Oben links ist Feld A1. Die gestrichelten Linien im offenen Blatt zeigen die Faltkanten.</p>
    {finished ? <>
      <Paper {...paper} title={own.length ? "Deine Lochungen" : "Eine mögliche Lochung"} folded={task.folds} holes={chosen}/>
      {task.folds.map((_, i) => <Paper key={i} {...paper} title={i+1 === task.folds.length ? (own.length ? "Dein geöffnetes Blatt" : "Das geöffnete Beispiel") : "Nach dem ersten Öffnen"}
        folded={task.folds.slice(0,task.folds.length-i-1)} holes={openPunches(task.side,task.folds,chosen,i+1)}/>)}
      <Paper {...paper} title="So lochst du für das Wunschmuster" folded={task.folds} holes={target}/>
      <Paper {...paper} title="Das Wunschmuster" folded={[]} holes={goal}/>
    </> : stage === "fold" ? <>
      <Paper {...paper} folded={task.folds.slice(0,foldedCount)} holes={[]} title={foldedCount ? "Einmal gefaltet" : "Dein Papierquadrat"}/>
      <p role="status">{foldedCount ? "Jetzt kommt die zweite Faltung." : "Falte das Papier, bevor du den Locher benutzt."}</p>
      <Button disabled={locked} onClick={()=>{
        const next = foldedCount + 1;
        setFoldedCount(next);
        if (next === task.folds.length) setStage("punch");
      }}>{task.folds[foldedCount] === "links" ? "Rechte Hälfte nach links falten" : "Untere Hälfte nach oben falten"}</Button>
    </> : stage === "punch" ? <>
      <p>Wähle ein oder zwei Felder zum Lochen. Tippe erneut, um eine Lochung zurückzunehmen.</p>
      <Paper {...paper} folded={task.folds} holes={own} title="Dein gefaltetes Papier" onToggle={stamp} disabled={locked}/>
      {notice && <p role="status">{notice}</p>}
      <Button disabled={locked || !own.length} onClick={()=>setStage("predict")}>Mit diesen Löchern weiter</Button>
    </> : stage === "predict" ? <>
      <Paper {...paper} folded={task.folds} holes={chosen} title="Deine Lochungen"/>
      <p>Das Papier bleibt noch gefaltet. Markiere auf dem Plan alle Felder, in denen nach dem Öffnen ein Loch sein wird.</p>
      <Paper {...paper} folded={[]} holes={guess} title="Deine Vorhersage" onToggle={id=>setGuess(toggle(guess,id))} disabled={locked}/>
      <Button disabled={locked || !guess.length} onClick={predict}>Vorhersage prüfen</Button>
    </> : transfer ? <>
      <Paper {...paper} folded={[]} holes={goal} title="Dieses neue Muster soll entstehen"/>
      <p>Das nächste Blatt wird genauso gefaltet. Wo musst du lochen, damit nach dem Öffnen das Wunschmuster entsteht?</p>
      <Paper {...paper} folded={task.folds} holes={rebuild} title="Deine Lochungen für das Wunschmuster" onToggle={id=>setRebuild(toggle(rebuild,id))} disabled={locked}/>
      <Button disabled={locked || !rebuild.length} onClick={checkTransfer}>Wunschmuster prüfen</Button>
    </> : <>
      <p role="status">{steps === 0 ? "Deine Vorhersage stimmt. Öffne dein Blatt selbst." : `${steps} von ${task.folds.length} Faltungen geöffnet.`}</p>
      <Paper {...paper} folded={task.folds.slice(0,task.folds.length-steps)} holes={openPunches(task.side,task.folds,chosen,steps)}
        title={steps === task.folds.length ? "Dein geöffnetes Blatt" : "So liegt dein Blatt jetzt"}/>
      <Button disabled={locked} onClick={()=>steps === task.folds.length ? setStage("transfer") : setSteps(steps+1)}>
        {steps === task.folds.length ? "Zum Wunschmuster" : opening[task.folds[task.folds.length-steps-1]]}
      </Button>
    </>}
  </section>;
}
