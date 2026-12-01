import {useState} from "react";
import {cellIssue,cellLabel,className,combinedIssue,lineOf,questionCells,type Direction} from "@/game/crossTable";
import type {CrossTableTask} from "@/game/types";
import {Button} from "@/ui/Button";
import type {FormatProps} from "./formats";

export function CrossTable({task,status,onAnswer}:FormatProps<CrossTableTask>){
  const [remaining,setRemaining]=useState(task.holes),[chosen,setChosen]=useState<number|null>(null);
  const [way,setWay]=useState<Direction|null>(null),[answer,setAnswer]=useState("");
  const [marked,setMarked]=useState<number[]>([]);
  const done=status==="right"||status==="reveal",locked=status!=="ask";
  const transfer=remaining.length===0;
  const sum=(indices:number[])=>indices.reduce((s,i)=>s+task.values[i],0);
  function check(){
    if(locked)return;
    if(transfer){const issue=combinedIssue(task,marked,answer);onAnswer(!issue,issue??undefined);return;}
    if(chosen===null||way===null)return;
    const issue=cellIssue(task,remaining,chosen,way,answer);
    if(issue)onAnswer(false,issue);
    else{setRemaining(remaining.filter(i=>i!==chosen));setChosen(null);setWay(null);setAnswer("");}
  }
  return <section className="grid gap-3">
    <p>Jedes Kind hat genau eine AG gewählt. Am rechten Rand stehen die Kinderzahlen der Klassen. Unten siehst du die Kinderzahlen der Angebote.</p>
    <table className="w-full table-fixed rounded-xl bg-white text-center text-sm">
      <caption className="font-bold">AG-Wünsche der Klassen 3a und 3b</caption>
      <thead><tr><th scope="col">Klasse</th>{task.clubs.map(name=><th key={name} scope="col" className="break-words">{name}</th>)}<th scope="col">Summe</th></tr></thead>
      <tbody>{[0,1].map(row=><tr key={row}><th scope="row">{className(row)}</th>
        {[0,1,2].map(col=>{
          const i=row*3+col,unknown=!done&&remaining.includes(i);
          const active=transfer?marked.includes(i):chosen===i;
          const targeted=done&&questionCells(task).includes(i);
          return <td key={col} className={"border p-0.5 "+(targeted?"bg-sun-light":"")}>{!done&&(unknown||transfer)?
            <button type="button" disabled={locked} aria-label={cellLabel(task,i)+(unknown?" ergänzen":", "+task.values[i]+(task.values[i]===1?" Kind":" Kinder")+", markieren")} aria-pressed={active}
              onClick={()=>{if(transfer)setMarked(active?marked.filter(n=>n!==i):[...marked,i]);else{setChosen(i);setWay(null);setAnswer("");}}}
              className={"min-h-11 w-full rounded "+(active?"bg-grape text-white":"bg-sky-light")}>{unknown?"?":task.values[i]}</button>:task.values[i]}</td>;
        })}<td className="border bg-mist font-bold">{sum(lineOf(row*3,"row"))}</td></tr>)}</tbody>
      <tfoot><tr><th scope="row">Summe</th>{[0,1,2].map(col=><td key={col} className="border bg-mist font-bold">{sum(lineOf(col,"column"))}</td>)}<td className="border">{sum([0,1,2,3,4,5])}</td></tr></tfoot>
    </table>
    {done?<p role="status">{task.solution}</p>:<>
      {transfer?<p>Die Klasse {className(task.askRow)} braucht Platz für alle Kinder aus <strong>{task.clubs[task.askCols[0]]} und {task.clubs[task.askCols[1]]}</strong>. Markiere ihre beiden Felder. Wie viele Kinder sind es zusammen?</p>:
        <><p>Tippe auf ein Fragezeichen. Nutze eine Zeile oder Spalte, die das Feld eindeutig bestimmt. Tipp: Oft fehlt dort nur eine Zahl.</p>
          {chosen!==null&&<fieldset disabled={locked}><legend className="font-bold">{cellLabel(task,chosen)} · Welche Summe nutzt du?</legend>
            {(["row","column"] as const).map(d=><button type="button" key={d} aria-pressed={way===d} className={"m-1 rounded-xl border p-2 "+(way===d?"bg-grape text-white":"bg-white")}
              onClick={()=>setWay(d)}>{d==="row"?"Summe der Klassenzeile":"Summe der AG-Spalte"}</button>)}
          </fieldset>}</>}
      {(transfer||chosen!==null)&&<label className="flex items-center justify-between">{transfer?"Kinder zusammen":"Zahl für das Feld"}
        <input aria-label={transfer?"Kinder zusammen":"Zahl für das Feld"} disabled={locked} inputMode="numeric" value={answer} onChange={e=>setAnswer(e.target.value)} className="w-20 rounded border p-2"/></label>}
      <Button disabled={locked||answer===""||(transfer?marked.length!==2:chosen===null||way===null)} onClick={check}>{transfer?"Antwort prüfen":"Feld eintragen"}</Button>
    </>}
  </section>;
}
