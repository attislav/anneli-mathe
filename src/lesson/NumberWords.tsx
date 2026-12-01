import {useState} from "react";
import {numberWord,readingIssue,wordParts,writingIssue} from "@/game/numberWords";
import type {NumberWordTask} from "@/game/types";
import {Button} from "@/ui/Button";
import type {FormatProps} from "./formats";

function WordBlocks({value}:{value:number}){
  const tens=Math.floor(value/10),ones=value%10;
  return <figure className="rounded-xl bg-sky-light p-2 text-center">
    <figcaption className="font-bold">Neues Material</figcaption>
    <svg role="img" aria-label={tens+(tens===1?" Zehnerstange und ":" Zehnerstangen und ")+ones+(ones===1?" einzelner Würfel":" einzelne Würfel")} viewBox="0 0 280 102" className="mx-auto w-full max-w-sm">
      {Array.from({length:tens},(_,i)=><g key={i} transform={"translate("+(i%3*70+4)+" "+(Math.floor(i/3)*22+8)+")"}>
        <rect width="60" height="9" fill="#85bce5" stroke="#284461"/>
        {Array.from({length:9},(_,j)=><path key={j} d={"M"+(j+1)*6+" 0v9"} stroke="#284461"/>)}
      </g>)}
      {Array.from({length:ones},(_,i)=><rect key={i} x={219+i%3*14} y={7+Math.floor(i/3)*15} width="6" height="9" fill="#eebe43" stroke="#594d2a"/>)}
      <text x="5" y="95" fontSize="13">Zehnerstangen</text><text x="212" y="95" fontSize="13">Einer</text>
    </svg>
    {value===0&&<p>Die Materialschale ist leer.</p>}
  </figure>;
}
export function NumberWords({task,status,onAnswer}:FormatProps<NumberWordTask>){
  const [values,setValues]=useState(["",""]),[second,setSecond]=useState(false),[chosen,setChosen]=useState<string[]>([]);
  const done=status==="right"||status==="reveal",locked=status!=="ask";
  function check(){
    if(locked)return;
    const issue=second?writingIssue(task.build,chosen):readingIssue(task,values[0],values[1]);
    if(issue)onAnswer(false,issue);
    else if(second)onAnswer(true);
    else setSecond(true);
  }
  return <section className="grid gap-3">
    <div className="rounded-xl bg-grape-light p-3 text-center"><p>Zahlwort</p><strong className="break-words text-2xl">{numberWord(task.read)}</strong>
      {(done||second)&&<p>{Math.floor(task.read/10)} Zehner und {task.read%10} Einer · {task.read}</p>}</div>
    {!second&&!done?<><details className="rounded-xl bg-white p-2"><summary className="cursor-pointer">Wortteile mit Abstand lesen</summary>
      <p className="flex flex-wrap gap-2">{wordParts(task.read).map(p=><span key={p} className="rounded border p-1">{p}</span>)}</p></details>
      <p>Trage die Anzahl in beide Stellen ein. Wenn eine Stelle leer wäre, schreibe 0.</p>
      <div className="grid grid-cols-2 gap-2">{["Zehner","Einer"].map((label,i)=><label key={label} className="grid rounded-xl border p-2 text-center">{label}
        <input aria-label={label} inputMode="numeric" maxLength={1} className="rounded border p-2 text-center" disabled={locked}
          value={values[i]} onChange={e=>setValues(values.map((v,j)=>j===i?e.target.value:v))}/></label>)}</div>
    </>:<><WordBlocks value={task.build}/>
      {!done&&<><p>Lege das Zahlwort für dieses neue Bild. Tippe die Wortkarten in deiner Reihenfolge an.</p>
        <div className="flex flex-wrap gap-2">{task.cards.map(p=><button type="button" key={p} disabled={locked||chosen.length===3||chosen.includes(p)}
          className="min-h-11 rounded-xl border bg-white px-3 disabled:opacity-50" onClick={()=>setChosen([...chosen,p])}>{p}</button>)}</div>
        <p role="status" className="min-h-12 break-words rounded-xl bg-sun-light p-2">Dein Zahlwort: <strong>{chosen.join("")||"…"}</strong></p>
        <button type="button" disabled={locked||!chosen.length} className="justify-self-start rounded-lg border p-2" onClick={()=>setChosen(chosen.slice(0,-1))}>Letzte Karte zurücknehmen</button></>}
    </>}
    {done?<p role="status">{task.solution}</p>:<Button disabled={locked||(second?!chosen.length:values.some(v=>!v))} onClick={check}>{second?"Zahlwort prüfen":"Stellen prüfen"}</Button>}
  </section>;
}
