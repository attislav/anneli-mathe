import { useState } from "react";
import { calendarDate, loanMonth, loanReturn, monthRows, pickupDays } from "@/game/monthLoan";
import { dateLabel, weekNames } from "@/game/weekly";
import type { MonthLoanTask } from "@/game/types";
import { Button } from "@/ui/Button";
import type { FormatProps } from "./formats";

function CalendarPiece({start,end,pickup,closed,chosen,planned,onDay,disabled}:{
  start:number;end:number;pickup:number;closed:number[];chosen:number|null;planned:number|null;onDay:(d:number)=>void;disabled:boolean;
}){
  return <table className="w-full table-fixed text-center"><caption className="font-bold">{calendarDate(start).getUTCDate()===1?"Erste":"Letzte"} Tage · {loanMonth(start)}</caption>
    <thead><tr>{weekNames.map(day=><th key={day} scope="col"><abbr title={day}>{day.slice(0,2)}</abbr></th>)}</tr></thead>
    <tbody>{monthRows(start,end).map((week,i)=><tr key={i}>{week.map((day,col)=><td key={col} className="p-0">
      {day!==null&&<button type="button" disabled={disabled} aria-pressed={chosen===day}
        aria-label={[dateLabel(day),day===pickup?"Abholtag":"",day===planned?"geplant":"",closed.includes(day)?"geschlossen":""].filter(Boolean).join(", ")}
        className={"min-h-11 w-full rounded-lg border font-bold "+(chosen===day?"border-ink bg-sun-light ":closed.includes(day)?"bg-rose-light ":day===pickup?"bg-sky-light ":"bg-white ")}
        onClick={()=>onDay(day)}>{calendarDate(day).getUTCDate()}<span className="block text-xs" aria-hidden="true">
          {closed.includes(day)?"×":day===pickup?"●":day===planned?"◆":chosen===day?"✓":" "}</span></button>}
    </td>)}</tr>)}</tbody>
  </table>;
}

export function MonthLoan({task,status,onAnswer}:FormatProps<MonthLoanTask>){
  const [pickup,setPickup]=useState<number|null>(null);
  const [transfer,setTransfer]=useState(false);
  const [chosen,setChosen]=useState<number|null>(null);
  const [entry,setEntry]=useState("");
  const [steps,setSteps]=useState(0);
  const locked=status!=="ask";
  const finished=status==="right"||status==="reveal";
  const day=pickup??pickupDays(task.boundary)[0];
  const result=loanReturn(task,day);
  const changed=transfer||finished;
  const closed=changed?task.closed:[];
  const active=finished?result.actual:chosen;
  function check(){
    if(locked || chosen===null)return;
    if(!changed){
      if(chosen!==result.planned)onAnswer(false,chosen===day+task.nights-1?
        "Zähle den Abholtag als Start. Eine Nacht später bist du beim nächsten Datum.":
        "Gehe für jede Nacht genau einen Tag weiter. Nach dem letzten Tag des Monats kommt die 1.");
      else{setTransfer(true);setChosen(null);}
    }else if(chosen!==result.actual){
      onAnswer(false,task.closed.includes(chosen)?"An diesem Tag ist geschlossen. Suche den ersten offenen Tag ab deinem geplanten Termin.":
        chosen<result.planned?"Dein Rückgabetag darf nicht vor dem geplanten Termin liegen.":"Prüfe, ob die Bücherei schon früher wieder geöffnet hat.");
    }else if(!/^\d+$/.test(entry)||Number(entry)!==result.nights)onAnswer(false,"Rechne zu den geplanten Nächten nur die zusätzlichen Nächte bis zur Rückgabe hinzu.");
    else onAnswer(true);
  }
  return <section className="grid gap-3">
    {pickup===null&&!finished?<fieldset disabled={locked}><legend className="font-bold">Wann holst du dein Buch ab?</legend>
      <div className="flex flex-wrap gap-2">{pickupDays(task.boundary).map(d=><button type="button" key={d} className="min-h-11 rounded-xl border bg-white p-2" onClick={()=>setPickup(d)}>{dateLabel(d)}</button>)}</div>
    </fieldset>:<>
      <p className="rounded-xl bg-sky-light p-2">Du holst dein Buch am <b>{dateLabel(day)}</b> ab und darfst es {task.nights} Nächte behalten.</p>
      {!changed&&<button type="button" disabled={locked} className="min-h-11 justify-self-start underline" onClick={()=>{setPickup(null);setSteps(0);setChosen(null);}}>Abholtag ändern</button>}
      {changed?<div className="rounded-xl bg-rose-light p-2"><p>Geplante Rückgabe: {dateLabel(result.planned)}.</p>
        <p>Neuer Aushang: Am {task.closed.map(dateLabel).join(" und am ")} ist geschlossen. An allen anderen Tagen ist geöffnet.</p>
        {!finished&&<p>Markiere den ersten offenen Tag ab deiner geplanten Rückgabe.</p>}</div>:
        <><p>Tippe auf den geplanten Rückgabetag. ● ist dein Abholtag.</p>
        <details className="rounded-xl border p-2"><summary className="min-h-11 cursor-pointer py-2">Nächte schrittweise zählen</summary>
          <div className="flex flex-wrap gap-2"><button type="button" disabled={locked||steps===0} className="min-h-11 rounded border px-2" onClick={()=>setSteps(steps-1)}>Eine Nacht zurück</button>
            <button type="button" disabled={locked||steps===task.nights} className="min-h-11 rounded border px-2" onClick={()=>setSteps(steps+1)}>Eine Nacht weiter</button></div>
          <p aria-live="polite">{steps===0?"Start":steps===1?"1 Nacht später":steps+" Nächte später"} · {dateLabel(day+steps)}</p>
        </details></>}
      {[{start:task.boundary-7,end:task.boundary-1},{start:task.boundary,end:Math.max(task.boundary+8,...task.closed)+1}].map(range=>
        <CalendarPiece key={range.start} {...range} pickup={day} closed={closed} planned={changed?result.planned:null}
          chosen={active} onDay={setChosen} disabled={locked}/>)}
      {changed&&!finished&&<label>Wie viele Nächte bleibt das Buch insgesamt bei dir?
        <input aria-label="Nächte insgesamt" inputMode="numeric" disabled={locked} className="ml-1 w-16 rounded border p-2" value={entry} onChange={e=>setEntry(e.target.value)}/></label>}
      {finished?<p>Abholung am {dateLabel(day)}, Rückgabe am {dateLabel(result.actual)}. Das Buch bleibt {result.nights} Nächte bei dir.</p>:
        <Button onClick={check} disabled={locked||chosen===null||(changed&&!entry)}>{changed?"Rückgabe prüfen":"Geplanten Tag prüfen"}</Button>}
    </>}
  </section>;
}
