import {useState} from "react";
import {chainIssue,chainValues,ruleText,undoRule} from "@/game/reverseChain";
import type {ChainTask} from "@/game/types";
import {Button} from "@/ui/Button";
import type {FormatProps} from "./formats";

export function ReverseChain({task,status,onAnswer}:FormatProps<ChainTask>){
  const [steps,setSteps]=useState(0);
  const [station,setStation]=useState<number|null>(null);
  const [backward,setBackward]=useState<boolean|null>(null);
  const [entry,setEntry]=useState("");
  const values=chainValues(task.start,task.machines);
  const changed=chainValues(task.newStart,task.machines);
  const end=values[values.length-1];
  const remaining=task.machines.length-steps;
  const done=status==="right"||status==="reveal";
  const locked=status!=="ask";
  const visibleSteps=done?task.machines.length:steps;
  const rule=station===null?null:task.machines[station];
  const reverseChoices=rule?.kind==="subtract"||rule?.kind==="divide"?[true,false]:[false,true];
  function check(){
    if(locked)return;
    if(remaining===0){
      const correct=/^\d+$/.test(entry)&&Number(entry)===changed.at(-1);
      onAnswer(correct,correct?undefined:`Starte jetzt bei ${task.newStart} und rechne in der Reihenfolge 1 bis ${task.machines.length}.`);
      return;
    }
    if(station===null||backward===null)return;
    const hint=chainIssue(task,steps,station,backward,entry);
    if(hint)onAnswer(false,hint);
    else {setSteps(steps+1);setStation(null);setBackward(null);setEntry("");}
  }
  return <section className="grid gap-3">
    <div className="rounded-xl bg-sky-light p-3"><strong>Vorwärts vom Start zum Ziel</strong>
      <ol className="mt-2 flex flex-wrap items-center gap-2">
        <li>Start {remaining>0&&!done?"?":task.start}</li>
        {task.machines.map((machine,i)=><li className="rounded border bg-white p-2" key={i}>
          <span className="block text-xs">Maschine {i+1}</span> {ruleText(machine)}</li>)}
        <li>Ziel {end}</li>
      </ol>
    </div>
    {visibleSteps>0&&<div className="rounded-xl bg-grape-light p-3"><strong>Rückweg</strong>
      <ol>{Array.from({length:visibleSteps},(_,i)=>{
        const station=task.machines.length-i-1;
        return <li key={station}>Maschine {station+1}: {values[station+1]} {ruleText(undoRule(task.machines[station]))} = {values[station]}</li>;
      })}</ol>
    </div>}
    {!done&&remaining>0?<><p>Du bist bei <strong>{values[remaining]}</strong>. Welche Maschine machst du jetzt rückgängig?</p>
      <div className="flex flex-wrap gap-2">{task.machines.slice(0,remaining).map((_,i)=><button type="button" key={i}
        disabled={locked} aria-pressed={station===i} className={"min-h-11 rounded-lg border px-3 "+(station===i?"bg-grape-light":"bg-white")}
        onClick={()=>{setStation(i);setBackward(null);setEntry("");}}>Maschine {i+1}</button>)}</div>
      {station!==null&&<fieldset><legend>Welche Regel macht Maschine {station+1} rückgängig?</legend>
        {reverseChoices.map(reverse=><button type="button" key={String(reverse)} disabled={locked} aria-pressed={backward===reverse}
          className={"mr-2 min-h-11 rounded-lg border px-4 "+(backward===reverse?"bg-sky-light":"bg-white")}
          onClick={()=>setBackward(reverse)}>{ruleText(reverse?undoRule(task.machines[station]):task.machines[station])}</button>)}
      </fieldset>}
      <label>Welche Zahl war vor dieser Maschine?
        <input aria-label="Zahl vor der Maschine" inputMode="numeric" disabled={locked} value={entry}
          className="ml-2 w-20 rounded border p-2" onChange={event=>setEntry(event.target.value)}/></label>
    </>:<div className="rounded-xl bg-leaf-light p-3">
      <strong>Noch einmal vorwärts</strong>
      <p>Schicke {task.newStart} beim Start hinein. Was kommt nach allen Maschinen heraus?</p>
      {done?<p>{changed.join(" → ")}</p>:<input aria-label="Neues Ziel" inputMode="numeric" disabled={locked} value={entry}
        className="w-20 rounded border p-2" onChange={event=>setEntry(event.target.value)}/>}
    </div>}
    {!done&&<Button disabled={locked||!entry||(remaining>0&&(station===null||backward===null))} onClick={check}>
      {remaining>0?"Rückschritt prüfen":"Neues Ziel prüfen"}</Button>}
  </section>;
}
