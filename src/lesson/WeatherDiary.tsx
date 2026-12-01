import { useState } from "react";
import { compareDays, weatherDays } from "@/game/weatherDiary";
import type { WeatherTask } from "@/game/types";
import { Button } from "@/ui/Button";
import type { FormatProps } from "./formats";

function DayPicker({ label, value, onChange, locked }: { label: string; value: number; onChange: (day: number) => void; locked: boolean }) {
  return <fieldset disabled={locked}>
    <legend className="mb-1 font-bold">{label}</legend>
    <div className="flex flex-wrap gap-2">{weatherDays.map((day,i)=>
      <button key={day} type="button" aria-pressed={i===value} onClick={()=>onChange(i)}
        className={"min-h-11 rounded-xl border-2 px-3 "+(i===value?"border-ink bg-sun-light":"bg-white")}>{day}</button>)}</div>
  </fieldset>;
}

export function WeatherDiary({task,status,onAnswer}: FormatProps<WeatherTask>) {
  const [stage,setStage]=useState<"compare"|"reconstruct">("compare");
  const [warmest,setWarmest]=useState(-1);
  const [strongest,setStrongest]=useState(-1);
  const [rise,setRise]=useState("");
  const [morning,setMorning]=useState(task.thursdayNoon);
  const [touched,setTouched]=useState(false);
  const result=compareDays(task.days);
  const locked=status!=="ask";
  const finished=status==="right"||status==="reveal";
  const transfer=stage==="reconstruct" || finished;
  const actualMorning=task.thursdayNoon-task.thursdayChange;
  const shown=finished?actualMorning:morning;
  function check() {
    if(locked)return;
    if(transfer) {
      if(morning===actualMorning)onAnswer(true);
      else onAnswer(false,task.thursdayChange>0?
        "Am Mittag war es wärmer. Gehe vom Mittagswert um die Erwärmung zurück.":
        "Am Mittag war es kühler. Gehe vom Mittagswert um die Abkühlung nach oben.");
    } else if(warmest!==result.warmest)onAnswer(false,"Lies nur die drei Mittagswerte. Welcher ist am höchsten?");
    else if(strongest!==result.strongest)onAnswer(false,"Vergleiche bei jedem Tag den Morgen mit dem Mittag. Wo ging es am weitesten nach oben?");
    else if(!/^\d+$/.test(rise)||Number(rise)!==result.changes[strongest])onAnswer(false,"Zähle an deinem Tag vom Morgenwert bis zum Mittagswert weiter. Wie viele Grad sind das?");
    else setStage("reconstruct");
  }
  return <section className="grid gap-3">
    <table className="w-full rounded-xl bg-sky-light text-center"><caption className="pb-1 font-bold">Unsere Messungen im Schulgarten</caption>
      <thead><tr>{["Tag","Morgens","Mittags"].map(label=><th key={label} scope="col" className="p-2">{label}</th>)}</tr></thead>
      <tbody>{task.days.map((d,i)=><tr className="border-t" key={i}><th scope="row" className="p-2">{weatherDays[i]}</th><td>{d.morning} °C</td><td>{d.noon} °C</td></tr>)}</tbody>
    </table>
    {transfer ? <p className="rounded-xl bg-sun-light p-2">Am {weatherDays[result.warmest]} war es mittags am wärmsten.
      Am {weatherDays[result.strongest]} stieg die Temperatur am stärksten, von {task.days[result.strongest].morning} °C auf {task.days[result.strongest].noon} °C. Das sind {result.changes[result.strongest]} Grad.</p> : <>
      <DayPicker label="Wann war es mittags am wärmsten?" value={warmest} onChange={setWarmest} locked={locked}/>
      <DayPicker label="Wann stieg die Temperatur vom Morgen bis zum Mittag am stärksten?" value={strongest} onChange={setStrongest} locked={locked}/>
      <label className="font-bold">Um wie viele Grad stieg sie an diesem Tag? <input disabled={locked} value={rise} onChange={e=>setRise(e.target.value)} inputMode="numeric"
        aria-label="Größte Erwärmung in Grad" className="w-16 rounded border p-2"/> Grad</label>
    </>}
    {transfer && <section className="grid gap-2 rounded-xl bg-white p-3"><h3 className="font-bold">Donnerstag fehlt im Tagebuch</h3>
      <p>Mittags sind es {task.thursdayNoon} °C. Seit dem Morgen ist es um {Math.abs(task.thursdayChange)} Grad {task.thursdayChange>0?"wärmer":"kühler"} geworden.</p>
      <p>{finished?"So stand das Thermometer am Morgen.":"Stelle das Thermometer auf die Temperatur am Morgen."}</p>
      <label className="grid gap-2"><strong>Morgentemperatur: {shown} °C</strong>
        <input aria-label="Morgentemperatur in Grad Celsius" type="range" min="0" max="30" step="1" value={shown}
          aria-valuetext={shown+" Grad Celsius"} className="h-11 w-full accent-sky-dark" disabled={locked}
          onChange={e=>{setMorning(Number(e.target.value));setTouched(true);}}/>
      </label>
      {!finished && <div className="flex flex-wrap gap-2">{[-1,1].map(step=><button type="button" key={step}
        disabled={locked || morning+step<0 || morning+step>30} onClick={()=>{setMorning(morning+step);setTouched(true);}}
        className="min-h-11 rounded-xl border bg-white px-3">{step<0?"1 Grad kälter":"1 Grad wärmer"}</button>)}</div>}
      {finished && <p>Von {actualMorning} °C morgens auf {task.thursdayNoon} °C mittags sind es {Math.abs(task.thursdayChange)} Grad {task.thursdayChange>0?"Erwärmung":"Abkühlung"}.</p>}
    </section>}
    {!finished && <Button disabled={locked || (transfer?!touched:warmest<0||strongest<0||!rise)} onClick={check}>{transfer?"Morgentemperatur prüfen":"Messungen vergleichen"}</Button>}
  </section>;
}
