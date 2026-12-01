import {useState} from "react";
import {chartAmounts,chartWinner,checkChartReading,checkRedraw,GRID_HEIGHT} from "@/game/chartScales";
import type {ScaleChartTask} from "@/game/types";
import {BarChart} from "@/ui/Detective";
import {Button} from "@/ui/Button";
import type {FormatProps} from "./formats";

const days=["Montag","Dienstag"];
export function ChartScales({task,status,onAnswer}:FormatProps<ScaleChartTask>){
  const [values,setValues]=useState(["",""]);
  const [winner,setWinner]=useState("");
  const [redraw,setRedraw]=useState(false);
  const [cells,setCells]=useState<number|null>(null);
  const done=status==="right"||status==="reveal";
  const locked=status!=="ask";
  const amounts=chartAmounts(task);
  const fruit=task.charts[0].rows[task.target];
  const step=task.charts[0].step;
  const shown=done?amounts[1]/step:cells??0;
  function check(){
    if(locked)return;
    if(!redraw){
      const issue=checkChartReading(task,values,winner);
      if(issue)onAnswer(false,issue);
      else setRedraw(true);
    }else{
      const correct=cells!==null&&checkRedraw(task,cells);
      onAnswer(correct,correct?undefined:`Am Dienstag waren es ${amounts[1]} Stück. Zähle für jedes Kästchen jetzt ${step}.`);
    }
  }
  return <section className="grid gap-3">
    <div className="grid gap-3 min-[450px]:grid-cols-2">{task.charts.map((chart,i)=>
      <figure key={days[i]} className="rounded-xl bg-white p-2 text-center">
        <figcaption className="font-bold">{days[i]} · 1 Kästchen zählt {chart.step}</figcaption>
        <div role="img" aria-label={`Säulen am ${days[i]}. ${chart.rows.map(row=>row.label+": "+row.value/chart.step+" Kästchen").join(". ")}. Je Kästchen ${chart.step} Stück.`}>
          <div aria-hidden="true"><BarChart rows={chart.rows} step={chart.step} max={GRID_HEIGHT*chart.step}/></div>
        </div>
      </figure>)}</div>
    {!redraw&&!done?<><p>Wie viele {fruit.label} waren es?</p>
      <div className="flex flex-wrap gap-3">{days.map((day,i)=><label key={day}>{day} <input
        aria-label={`${fruit.label} am ${day}`} value={values[i]} inputMode="numeric" disabled={locked}
        className="w-16 rounded border p-2" onChange={event=>setValues(values.map((old,j)=>j===i?event.target.value:old))}/></label>)}</div>
      <fieldset><legend>Wann wurden mehr verkauft?</legend>{[...days,"gleich"].map(option=>
        <button type="button" key={option} disabled={locked} aria-pressed={option===winner}
          className={"mr-2 min-h-11 rounded-lg border px-3 "+(option===winner?"bg-sky-light":"bg-white")}
          onClick={()=>setWinner(option)}>{option==="gleich"?"Gleich viele":option}</button>)}</fieldset></>:<>
      <p className="rounded-xl bg-sky-light p-2">{fruit.label}: Montag {amounts[0]} Stück, Dienstag {amounts[1]} Stück.
        {" "}{chartWinner(task)==="gleich"?"Gleich viele.":chartWinner(task)+" hat mehr."}</p>
      <p>Zeichne den Dienstag mit der Skala vom Montag. Ein Kästchen zählt hier {step}.</p>
      <BarChart rows={[{...fruit,label:"Montag"},{...fruit,label:"Dienstag"}]} step={step} max={GRID_HEIGHT*step}
        heights={[amounts[0],shown*step]}/>
      <p aria-live="polite">Dienstag: {shown} Kästchen.</p>
      {!done&&<fieldset><legend>Wähle die Höhe der Dienstagssäule in Kästchen.</legend>
        <div className="flex flex-wrap gap-1">{Array.from({length:GRID_HEIGHT+1},(_,n)=>
          <button type="button" key={n} aria-label={`${n} Kästchen`} disabled={locked} aria-pressed={cells===n}
            className={"min-h-11 min-w-11 rounded-lg border "+(cells===n?"bg-grape-light":"bg-white")}
            onClick={()=>setCells(n)}>{n}</button>)}</div>
      </fieldset>}
    </>}
    {done?<strong>{shown} Kästchen · {step} Stück = {amounts[1]} Stück.</strong>:
      <Button disabled={locked||(redraw?cells===null:!winner||values.some(v=>!v))} onClick={check}>
        {redraw?"Neue Säule prüfen":"Zahlen vergleichen"}
      </Button>}
  </section>;
}
