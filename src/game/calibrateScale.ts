import {pick,randInt} from "./random";
import type {CalibrationTask,Level} from "./types";

export type ScaleData = {
  unit:"g"|"ml"; start:number; step:number; intervals:number; left:number; right:number; missing:number; pointer:number;
};
export const markValue=(scale:ScaleData,index:number)=>scale.start+index*scale.step;

export function calibrationIssue(scale:ScaleData,gaps:string,increment:string,label:string){
  const count=scale.right-scale.left;
  if(!/^\d+$/.test(gaps)||Number(gaps)!==count)return "Zähle die Lücken von der ersten bekannten Markierung bis zur zweiten. Jede Lücke ist ein Schritt.";
  if(!/^\d+$/.test(increment)||Number(increment)!==scale.step)
    return `Von ${markValue(scale,scale.left)} bis ${markValue(scale,scale.right)} ${scale.unit} sind es ${count} gleiche Schritte. Teile den ganzen Unterschied auf diese Schritte auf.`;
  if(!/^\d+$/.test(label)||Number(label)!==markValue(scale,scale.missing)){
    const direction=scale.missing<scale.left?(scale.unit==="ml"?"nach unten":"nach links"):(scale.unit==="ml"?"nach oben":"nach rechts");
    return `Beginne bei ${markValue(scale,scale.left)} ${scale.unit} und gehe in ${scale.step}er-Schritten ${direction}.`;
  }
  return null;
}

export function calibrateScale(level:Level):Omit<CalibrationTask,"id"|"skillId"|"level">{
  const intervals=level<=2?5:pick([6,7,8]);
  const step=pick(level===1?[2,5,10]:level===2?[5,10,20]:level===3?[2,5,10,25]:[5,10,20,25,50,100]);
  const unit=pick(["g","ml"] as const);
  // Der sichtbare Ausschnitt endet stets spätestens bei 1000.
  const start=level<=2?0:randInt(1,Math.min(10,Math.floor(1000/step)-intervals))*step;
  const left=level===1?0:randInt(0,intervals-3);
  const right=left+randInt(2,Math.min(level<=2?3:5,intervals-left));
  const indices=Array.from({length:intervals+1},(_,i)=>i);
  const available=indices.filter(i=>i!==left&&i!==right);
  const missing=pick(available);
  const pointer=pick(available.filter(i=>i!==missing));
  const scale={unit,start,step,intervals,left,right,missing,pointer};
  const device=unit==="g"?"Waage":"Messbecher";
  return {...scale,format:"calibrate-scale", question:`Auf der Skala am ${device==="Waage"?"Messgerät":device} fehlen Zahlen. Repariere sie mithilfe der zwei bekannten Werte.`,
    hint:"Ziehe den kleineren bekannten Wert vom größeren ab. Zähle die gleich breiten Lücken zwischen den beiden Strichen.",
    solution:`Zwischen ${markValue(scale,left)} und ${markValue(scale,right)} ${unit} liegen ${right-left} Lücken. Jede zählt ${step} ${unit}. Bei ? steht ${markValue(scale,missing)} ${unit}. Der neue Messwert ${markValue(scale,pointer)} ${unit} liegt am ${pointer+1}. Strich von ${unit==="g"?"links":"unten"}.`};
}
