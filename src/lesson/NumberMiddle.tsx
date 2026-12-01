import {useState} from "react";
import {approachIssue,middlePoints,mirrorIssue} from "@/game/numberMiddle";
import type {MiddleTask} from "@/game/types";
import {Button} from "@/ui/Button";
import type {FormatProps} from "./formats";

function Axis({center,limit,startPins,figures,showCenter}:{center:number;limit:number;startPins:number[];figures:number[];showCenter:boolean}){
  const first=Math.max(0,Math.min(limit-20,Math.floor(center)-10));
  const xy=(n:number)=>22+(n-first)*17;
  const ticks=Array.from({length:21},(_,i)=>i+first);
  const mid=Number.isInteger(center)?"bei "+center:"zwischen "+Math.floor(center)+" und "+Math.ceil(center);
  return <svg viewBox="0 0 384 105" className="w-full rounded-xl bg-sky-light" role="img"
    aria-label={"Zahlenstrahl von "+first+" bis "+(first+20)+". Tore: "+startPins.join(" und ")+(figures.length?". Figuren: "+figures.join(" und "):"")+(showCenter?". Mitte "+mid:"")}>
    <path d="M22 61h340" stroke="#30455b" strokeWidth="2"/>
    {ticks.map(n=><g key={n}><path d={"M"+xy(n)+" 57v9"} stroke="#30455b"/>{(n%5===0||n===first||n===first+20)&&<text x={xy(n)} y="85" textAnchor="middle" fontSize="12">{n}</text>}</g>)}
    {startPins.map((n,i)=><path key={i} d={"M"+xy(n)+" 59V33h8l-8 7"} fill="#63538e" stroke="#38434f"/>)}
    {figures.map((n,i)=><g key={i}><circle cx={xy(n)} cy={i===0?47:23} r="8" fill={i===0?"#166545":"#8a4817"}/>
      <text x={xy(n)} y={i===0?50:26} textAnchor="middle" fontSize="10" fill="white">{i===0?"L":"R"}</text></g>)}
    {showCenter&&<path d={"M"+xy(center)+" 62v9m-4 0 4 5 4-5"} fill="none" stroke="#8b2767" strokeWidth="2"/>}
  </svg>;
}
export function NumberMiddle({task,status,onAnswer}:FormatProps<MiddleTask>){
  const [jumps,setJumps]=useState<number[]>([]),[choice,setChoice]=useState<"one"|"between"|null>(null);
  const [second,setSecond]=useState(false),[answer,setAnswer]=useState("");
  const done=status==="right"||status==="reveal",locked=status!=="ask";
  const moved=jumps.reduce((s,n)=>s+n,0),left=task.left+moved,right=task.right-moved;
  const mid=middlePoints(task.nextLeft,task.nextRight),known=task.knownLeft?task.nextLeft:task.nextRight;
  const limit=task.level<=2?20:100;
  function check(){
    if(locked)return;
    const issue=second?mirrorIssue(task,answer):choice?approachIssue(task,jumps,choice):"Wähle die Lage der Mitte.";
    if(issue)onAnswer(false,issue);
    else if(second)onAnswer(true);
    else setSecond(true);
  }
  return <section className="grid gap-3">
    {!second&&!done?<><p>Links ist das Tor bei {task.left}, rechts bei {task.right}. Schiebe beide Figuren gleich weit nach innen, bis sie sich treffen oder nur noch ein Schritt zwischen ihnen liegt.</p>
      <Axis center={(task.left+task.right)/2} limit={limit} startPins={[task.left,task.right]} figures={[left,right]} showCenter={false}/>
      <p aria-live="polite">Linke Figur bei {left} · Rechte Figur bei {right}.</p>
      <div className="flex flex-wrap gap-1">{[1,2,5].map(n=><button type="button" disabled={locked||right-left<2*n} key={n}
        className="min-h-11 rounded-xl border bg-white p-2 disabled:opacity-40" onClick={()=>{setJumps([...jumps,n]);setChoice(null);}}>Beide {n} {n===1?"Schritt":"Schritte"}</button>)}
        <button type="button" disabled={locked||!jumps.length} className="rounded border p-2" onClick={()=>{setJumps(jumps.slice(0,-1));setChoice(null);}}>Schritt zurück</button>
      </div>
      <fieldset disabled={locked}><legend>Wo liegt die genaue Mitte?</legend>{(["one","between"] as const).map(c=><button type="button" key={c} aria-pressed={choice===c}
        className={"m-1 rounded-xl border p-2 "+(choice===c?"bg-grape text-white":"bg-white")} onClick={()=>setChoice(c)}>{c==="one"?"Genau auf einem Zahlenstrich":"Genau zwischen zwei Zahlenstrichen"}</button>)}</fieldset>
    </>:<><p>Neuer Weg: Das {task.knownLeft?"linke":"rechte"} Tor steht bei <strong>{known}</strong>. Die Mitte liegt <strong>{mid.length===1?"genau bei "+mid[0]:"zwischen "+mid[0]+" und "+mid[1]}</strong>.</p>
      <Axis center={(task.nextLeft+task.nextRight)/2} limit={limit} startPins={done?[task.nextLeft,task.nextRight]:[known]} figures={[]} showCenter/>
      {!done&&<label>Bei welcher Zahl steht das andere Tor? <input aria-label="Anderes Tor" disabled={locked} inputMode="numeric"
        value={answer} onChange={e=>setAnswer(e.target.value)} className="w-16 rounded border p-2"/></label>}
    </>}
    {done?<p role="status">{task.solution}</p>:<Button disabled={locked||(second?!answer:choice===null)} onClick={check}>{second?"Fehlendes Tor prüfen":"Mitte prüfen"}</Button>}
  </section>;
}
