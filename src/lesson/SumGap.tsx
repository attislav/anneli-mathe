import {useState} from "react";
import {afterGift,cardAmount,allocationIssue,allot,originalAmounts} from "@/game/sumGap";
import type {SumGapTask} from "@/game/types";
import {Button} from "@/ui/Button";
import type {FormatProps} from "./formats";
const symbols=["Mehr bei der ersten Person","Gleich viele","Mehr bei der zweiten Person"];
function Cards({amount}:{amount:number}){
  return <div aria-label={cardAmount(amount)} className="flex flex-wrap gap-1">{amount===0?<span>Leer</span>:<>
    {Array.from({length:Math.floor(amount/5)},(_,i)=><span key={"f"+i} aria-hidden="true" className="rounded border-2 border-sky-700 bg-sky-100 px-1">5</span>)}
    {Array.from({length:amount%5},(_,i)=><span key={"s"+i} aria-hidden="true" className="rounded border px-1">1</span>)}</>}</div>;
}
export function SumGap({task,status,onAnswer}:FormatProps<SumGapTask>){
  const [amounts,setAmounts]=useState([0,0]),[stage,setStage]=useState(0),[choice,setChoice]=useState<number|null>(null),[difference,setDifference]=useState("");
  const first=originalAmounts(task),changed=afterGift(task),rest=task.total-amounts[0]-amounts[1];
  const correctChoice=changed[0]===changed[1]?1:changed[0]>changed[1]?0:2,answer=Math.abs(changed[0]-changed[1]);
  const locked=status!=="ask",done=status==="right"||status==="reveal";
  const owners=[task.names[0],"Gleich viele",task.names[1]];
  function check(){
    if(stage===0){
      const issue=allocationIssue(task,amounts);
      if(issue)onAnswer(false,issue);else setStage(1);
      return;
    }
    if(choice!==correctChoice)return onAnswer(false,"Von einem Umschlag gehen Karten weg, im anderen kommen dieselben Karten dazu. Vergleiche danach.");
    if(!/^\d+$/.test(difference)||Number(difference)!==answer)return onAnswer(false,"Rechne erst beide neuen Mengen aus. Wie viele Karten fehlen von der kleineren zur größeren Menge?");
    onAnswer(true);
  }
  const giftText=task.names[task.giver]+" schenkt "+task.names[1-task.giver]+" "+cardAmount(task.gift)+".";
  const put=(a:number,b:number)=>setAmounts(allot(task,amounts,a,b));
  return <section className="grid gap-3"><strong>Zusammen haben {task.names.join(" und ")} {task.total} Sammelkarten.</strong>
    <p>{task.gap===0?"Beide haben gleich viele Karten.":task.names[task.larger]+" hat "+cardAmount(task.gap)+" mehr als "+task.names[1-task.larger]+"."}</p>
    {stage===0&&!done&&<><div className="rounded-xl bg-sun-light p-2">Noch zu verteilen: {rest}<Cards amount={rest}/></div>
      <div className="flex flex-wrap gap-2">{[1,5].map(n=><button type="button" className="rounded-xl border p-2" key={n} disabled={locked||rest<2*n} onClick={()=>put(n,n)}>Beiden je {n} geben</button>)}</div></>}
    <div className="grid grid-cols-2 gap-2">{task.names.map((name,i)=><div key={name} className="rounded-xl border bg-white p-2"><strong>{name} · {cardAmount(done?first[i]:amounts[i])}</strong>
      <Cards amount={done?first[i]:amounts[i]}/>{!done&&stage===0&&<div className="mt-1 flex flex-wrap gap-1">{[-5,-1,1,5].map(n=><button type="button" key={n} aria-label={name+" "+(n>0?"plus ":"minus ")+Math.abs(n)}
        className="min-h-10 rounded border px-2" disabled={locked||(n>0?rest<n:amounts[i]<-n)} onClick={()=>put(i===0?n:0,i===1?n:0)}>{n>0?"+":""}{n}</button>)}</div>}</div>)}</div>
    {(stage===1||done)&&<><p><strong>Eine neue Verteilung:</strong> {giftText} Insgesamt bleiben es {task.total} Karten.</p>
      {done?<p>{task.names[0]} hat jetzt {cardAmount(changed[0])}. {task.names[1]} hat {cardAmount(changed[1])}. Der Unterschied beträgt {cardAmount(answer)}.</p>:
      <><fieldset disabled={locked}><legend>Wer hat danach mehr?</legend>{owners.map((label,i)=><button type="button" key={label} aria-label={symbols[i]+": "+label} aria-pressed={i===choice}
        onClick={()=>setChoice(i)} className={"m-1 rounded-xl border p-2 "+(i===choice?"bg-grape text-white":"bg-white")}>{label}</button>)}</fieldset>
        <label>Wie groß ist der neue Unterschied? <input inputMode="numeric" aria-label="Neuer Unterschied" value={difference} disabled={locked} onChange={e=>setDifference(e.target.value)} className="w-16 rounded border p-1"/> {Number(difference)===1?"Karte":"Karten"}</label></>}</>}
    {!done&&<Button disabled={locked||(stage===1&&(choice===null||!difference))} onClick={check}>{stage===0?"Umschläge prüfen":"Veränderung prüfen"}</Button>}</section>;
}
