import {useState} from "react";
import {calibrationIssue,markValue,type ScaleData} from "@/game/calibrateScale";
import type {CalibrationTask} from "@/game/types";
import {Button} from "@/ui/Button";
import type {FormatProps} from "./formats";

function ScaleDrawing({scale,calibrated,pointer}:{scale:ScaleData;calibrated:boolean;pointer:number|null}){
  const marks=Array.from({length:scale.intervals+1},(_,i)=>i);
  const vertical=scale.unit==="ml";
  const direction=vertical?"unten":"links";
  const excerpt=scale.start>0;
  const description=(excerpt?"Ausschnitt der Skala. Die Null liegt außerhalb. ":"")+
    `${marks.length} gleichmäßig verteilte Striche. Gezählt wird von ${direction}. `+
    [scale.left,scale.right].map(i=>`Strich ${i+1}: ${markValue(scale,i)} ${scale.unit}`).join(". ")+
    `. Strich ${scale.missing+1}: ${calibrated?markValue(scale,scale.missing)+" "+scale.unit:"Fragezeichen"}.`+
    (pointer===null?"":` Zeiger an Strich ${pointer+1}.`);
  return <figure className="rounded-2xl bg-sky-light p-2 text-center">
    <figcaption className="font-bold">{vertical?"Messbecher · Milliliter":"Waage · Gramm"}{excerpt?" · Ausschnitt":""}</figcaption>
    <svg role="img" aria-label={description} className={vertical?"mx-auto h-64 w-full":"mx-auto w-full max-w-xl"}
      viewBox={vertical?"0 0 145 252":"0 0 360 94"}>
      {vertical?(excerpt?<g fill="none" stroke="#35436A" strokeWidth="2">
        <path d="M37 18V237m48-219V237"/><path d="m31 242 12-9m36 9 12-9"/>
      </g>:<path d="M37 18v208h48V18" fill="white" stroke="#35436A" strokeWidth="2"/>):
        <path d="M20 53H340" stroke="#35436A" strokeWidth="3"/>}
      {marks.map(i=>{
        const position=vertical?226-i*202/scale.intervals:20+i*320/scale.intervals;
        const known=i===scale.left||i===scale.right||i===scale.missing;
        const value=i===scale.missing&&!calibrated?"?":markValue(scale,i);
        return <g key={i}>
          <path d={vertical?`M65 ${position}h20`:`M${position} 45v16`} stroke="#35436A" strokeWidth="2"/>
          {known&&<text x={vertical?91:position} y={vertical?position+4:36}
            textAnchor={vertical?"start":"middle"} fontSize="13" fill="#22264A">{value}</text>}
          <text x={vertical?55:position} y={vertical?position+4:78} textAnchor="middle" fontSize="10" fill="#415277">{i+1}</text>
          {pointer===i&&<path d={vertical?`M13 ${position}h22m-6 -5l6 5-6 5`:`M${position} 4v18m-5 -6l5 6 5-6`}
            fill="none" stroke="#6D37AC" strokeWidth="4"/>}
        </g>;
      })}
    </svg>
    <p className="text-sm">Strich 1 ist ganz {direction}. Die kleinen Nummern benennen die Striche.</p>
    {excerpt&&<p className="text-sm">Du siehst einen Ausschnitt. Die Null liegt außerhalb des Bildes.</p>}
  </figure>;
}

export function Calibration({task,status,onAnswer}:FormatProps<CalibrationTask>){
  const [values,setValues]=useState(["","",""]);
  const [calibrated,setCalibrated]=useState(false);
  const [pointer,setPointer]=useState<number|null>(null);
  const done=status==="right"||status==="reveal";
  const locked=status!=="ask";
  const fields=["Lücken zwischen den bekannten Werten",`Wert je Lücke in ${task.unit}`,`Fehlender Wert bei ? in ${task.unit}`];
  function check(){
    if(locked)return;
    if(!calibrated){
      const issue=calibrationIssue(task,values[0],values[1],values[2]);
      if(issue)onAnswer(false,issue);
      else setCalibrated(true);
    }else{
      const correct=pointer===task.pointer;
      onAnswer(correct,correct?undefined:`Gehe von einer bekannten Zahl in ${task.step}er-Schritten zum neuen Messwert.`);
    }
  }
  return <section className="grid gap-3">
    <ScaleDrawing scale={task} calibrated={calibrated||done} pointer={done?task.pointer:pointer}/>
    {!calibrated&&!done?<div className="grid gap-2">{fields.map((label,i)=><label key={label} className="flex items-center justify-between gap-2">
      {label}<input aria-label={label} inputMode="numeric" disabled={locked} value={values[i]} className="w-16 shrink-0 rounded border p-2"
        onChange={event=>setValues(values.map((old,j)=>j===i?event.target.value:old))}/></label>)}</div>:<>
      <p className="rounded-lg bg-leaf-light p-2">{markValue(task,task.right)} − {markValue(task,task.left)} = {(task.right-task.left)*task.step} {task.unit}.
        {" "}{task.right-task.left} gleich große Lücken, jede zählt {task.step} {task.unit}.</p>
      <p>Stelle den Zeiger auf <strong>{markValue(task,task.pointer)} {task.unit}</strong>.</p>
      {!done&&<fieldset><legend>An welchen Strich gehört der Zeiger?</legend><div className="flex flex-wrap gap-1">
        {Array.from({length:task.intervals+1},(_,i)=><button type="button" aria-pressed={pointer===i} key={i}
          aria-label={`Zeiger auf Strich ${i+1}`} disabled={locked} onClick={()=>setPointer(i)}
          className={"min-h-11 min-w-11 rounded-lg border "+(pointer===i?"bg-grape-light":"bg-white")}>{i+1}</button>)}
      </div></fieldset>}
    </>}
    {done?<strong>{markValue(task,task.pointer)} {task.unit} gehören an Strich {task.pointer+1}.</strong>:
      <Button disabled={locked||(calibrated?pointer===null:values.some(v=>!v))} onClick={check}>{calibrated?"Zeiger prüfen":"Skala prüfen"}</Button>}
  </section>;
}
