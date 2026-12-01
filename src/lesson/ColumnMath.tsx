import { useState } from "react";
import { digitAt, donorFor, placeLetters, placeNames, placesFor, unbundle, writtenColumns } from "@/game/columnMath";
import type { ColumnTask } from "@/game/types";
import { Button } from "@/ui/Button";
import type { FormatProps } from "./formats";

export function ColumnMath({task,status,onAnswer}:FormatProps<ColumnTask>) {
  const {top,bottom,minus}=task;
  const count=placesFor(top,bottom,minus);
  const columns=Array.from({length:count},(_,i)=>count-i-1);
  const [aligned,setAligned]=useState(false);
  const [bottomRow,setBottomRow]=useState<string[]>(()=>Array(count).fill(""));
  const [upper,setUpper]=useState(()=>Array.from({length:count},(_,i)=>digitAt(top,i)));
  const [answers,setAnswers]=useState<number[]>([]);
  const [carries,setCarries]=useState<number[]>([0]);
  const [entry,setEntry]=useState("");
  const [outgoing,setOutgoing]=useState<number | null>(null);
  const [lastSwap,setLastSwap]=useState("");
  const place=answers.length;
  const b=digitAt(bottom,place);
  const needed=minus ? donorFor(upper,place,b) : -1;
  const locked=status!=="ask";
  const finished=status==="right" || status==="reveal";
  const result=minus?top-bottom:top+bottom;
  const significant=(value:number,i:number)=>i<String(value).length?digitAt(value,i):"";

  function align() {
    if (locked) return;
    for (const i of columns) {
      if (bottomRow[i]!==String(significant(bottom,i)) && !(significant(bottom,i)==="" && bottomRow[i]==="0")) {
        onAnswer(false,`Prüfe die Spalte für ${placeNames[i]}. Lies ${bottom} von rechts nach links.`);
        return;
      }
    }
    setAligned(true);
  }
  function exchange(donor:number) {
    if (locked) return;
    if (donor!==needed) {
      onAnswer(false,upper[donor]===0 ? `Hier ist kein ${placeNames[donor]} mehr. Schaue eine Stelle weiter links.`
        : "Tausche zuerst aus der nächsten gefüllten Spalte links von deiner Rechenstelle.");
      return;
    }
    setUpper(unbundle(upper,donor));
    setLastSwap(`1 ${placeNames[donor]} wurde zu 10 ${placeNames[donor-1]}.`);
  }
  function checkDigit() {
    if (locked || needed>=0) return;
    const raw=minus?upper[place]-b:upper[place]+b+carries[place];
    if (!/^\d$/.test(entry) || Number(entry)!==raw%10) {
      onAnswer(false,minus ? `Rechne in der Spalte für ${placeNames[place]}: ${upper[place]} minus ${b}.`
        : `Addiere die Zahlen der Spalte${carries[place]?" zusammen mit dem Übertrag":""}. Welche Ziffer bleibt an dieser Stelle?`);
      return;
    }
    if (!minus && place<count-1 && outgoing!==Math.floor(raw/10)) {
      onAnswer(false,`Prüfe, ob du zehn ${placeNames[place]} zu einem ${placeNames[place+1]} bündeln kannst.`);
      return;
    }
    setAnswers([...answers,Number(entry)]);
    setCarries([...carries,Math.floor(raw/10)]);
    setEntry(""); setOutgoing(null); setLastSwap("");
    if (place===count-1) onAnswer(true);
  }
  const inputStyle="h-11 w-11 rounded-lg border-2 border-grape bg-white text-center text-lg font-bold";
  return <section className="grid gap-3">
    <table className="w-full table-fixed rounded-xl bg-sky-light text-center">
      <caption className="py-2 font-bold">Stellenwerttafel</caption>
      <thead><tr><th scope="col" className="w-16"><span className="sr-only">Rechenzeile</span></th>
        {columns.map(i=><th scope="col" key={i}><abbr title={placeNames[i]}>{placeLetters[i]}</abbr></th>)}</tr></thead>
      <tbody>
        <tr><th scope="row"><span className="sr-only">Erste Zahl</span></th>
          {columns.map(i=><td className="py-1 font-bold" key={i}>{significant(top,i)}</td>)}</tr>
        {minus && aligned && upper.some((n,i)=>n!==digitAt(top,i)) && !finished &&
          <tr className="bg-sun-light"><th scope="row" className="text-xs">Getauscht</th>{columns.map(i=><td key={i}>{upper[i]}</td>)}</tr>}
        {!minus && aligned && carries.includes(1) && <tr className="bg-sun-light"><th scope="row" className="text-xs">Übertrag</th>
          {columns.map(i=><td key={i}>{carries[i]===1?"1":""}</td>)}</tr>}
        <tr><th scope="row"><span aria-hidden="true">{minus?"−":"+"}</span><span className="sr-only">Zweite Zahl</span></th>
          {columns.map(i=><td key={i} className="py-1">
            {aligned || finished ? significant(bottom,i) : <input aria-label={`Zweite Zahl: ${placeNames[i]}`} inputMode="numeric"
              maxLength={1} className={inputStyle} value={bottomRow[i]} disabled={locked}
              onChange={event=>{const v=event.target.value;if(/^\d?$/.test(v))setBottomRow(bottomRow.map((old,p)=>p===i?v:old));}}/>}
          </td>)}</tr>
        <tr className="border-t-2 border-ink"><th scope="row" className="text-xs">Ergebnis</th>
          {columns.map(i=><td key={i} className={"py-2 font-bold "+(aligned && i===place && !finished?"bg-grape-light":"")}>
            {finished?significant(result,i):answers[i]??"·"}</td>)}</tr>
      </tbody>
    </table>
    {finished ? <>
      <p className="font-bold">{top} {minus?"−":"+"} {bottom} = {result}</p>
      <details open={status==="reveal" || undefined}><summary className="cursor-pointer py-2">Die einzelnen Spalten ansehen</summary>
        <ol className="list-decimal pl-6">{writtenColumns(top,bottom,minus).map((text,i)=><li key={i}>{text}</li>)}</ol>
      </details>
    </> : !aligned ? <>
      <p>Trage {bottom} in die zweite Zeile ein. Nicht gebrauchte Stellen dürfen leer bleiben.</p>
      <Button disabled={locked || bottomRow.every(v=>v==="")} onClick={align}>Stellen prüfen</Button>
    </> : <>
      <p role="status">{lastSwap}</p>
      {needed>=0 ? <fieldset disabled={locked}><legend className="font-bold">
        Du hast {upper[place]} {placeNames[place]} und brauchst {b}. Was tauschst du?</legend>
        <div className="flex flex-wrap gap-2">{columns.filter(i=>i>place).map(i=>
          <button type="button" className="min-h-11 rounded-xl border bg-white p-2" key={i} onClick={()=>exchange(i)}>
            1 {placeNames[i]} in 10 {placeNames[i-1]} tauschen</button>)}</div>
      </fieldset> : <>
        <label className="grid justify-items-start gap-1">
          Welche Ziffer schreibst du bei den {placeNames[place]}n ins Ergebnis?
          <span>{upper[place]} {minus?"−":"+"} {b}{!minus && carries[place]===1?" + 1 (Übertrag)":""}</span>
          <input aria-label={`Ergebnisziffer für ${placeNames[place]}: ${upper[place]} ${minus?"minus":"plus"} ${b}${!minus&&carries[place]===1?" plus 1 Übertrag":""}`}
            inputMode="numeric" maxLength={1} className={inputStyle} disabled={locked}
            value={entry} onChange={e=>{if(/^\d?$/.test(e.target.value))setEntry(e.target.value);}}/>
        </label>
        {minus && place===count-1 && upper[place]===b && result>0 &&
          <p>Trage hier die 0 ein. Ganz vorne lassen wir sie im fertigen Ergebnis weg.</p>}
        {!minus && place<count-1 && <fieldset disabled={locked}><legend>Was geht in die nächste Spalte?</legend>
          <div className="flex flex-wrap gap-2">{[0,1].map(n=><button type="button" key={n} aria-pressed={outgoing===n}
            className={"min-h-11 rounded-xl border px-3 "+(outgoing===n?"bg-grape-light":"bg-white")}
            onClick={()=>setOutgoing(n)}>{n===0?"Kein Übertrag":`1 ${placeNames[place+1]}`}</button>)}</div>
        </fieldset>}
        <Button disabled={locked || entry==="" || (!minus && place<count-1 && outgoing===null)} onClick={checkDigit}>Spalte prüfen</Button>
      </>}
    </>}
  </section>;
}
