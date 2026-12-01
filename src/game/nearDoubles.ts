import {pick,shuffle} from "./random";
import type {Level,NearDoubleTask} from "./types";
export type AddPair=[number,number];
export type NearData={first:AddPair;next:AddPair};
export function doubleBridge(pair:AddPair,base:number){
  const doubled=2*base,total=pair[0]+pair[1];
  return {doubled,adjust:total-doubled,total};
}
export function bridgeIssue(pair:AddPair,base:number,adjust:number,doubled:string,total:string){
  const expected=doubleBridge(pair,base);
  if(!pair.includes(base))return "Wähle zuerst eine der beiden Zahlen für deine Verdopplung.";
  if(!/^\d+$/.test(doubled)||Number(doubled)!==expected.doubled)return "Schau auf die zwei gleichen Reihen vor dem Ausgleich. Wie viel ist "+base+" + "+base+"?";
  if(adjust!==expected.adjust)return adjust<expected.adjust?"Die kopierte Reihe ist noch zu kurz für die Aufgabe oben. Lege die fehlenden Plättchen dazu.":"Die kopierte Reihe ist noch zu lang für die Aufgabe oben. Nimm die überzähligen Plättchen weg.";
  if(!/^\d+$/.test(total)||Number(total)!==expected.total)return "Dein Ausgleich am Material passt. Übertrage ihn auf deine Verdopplungszahl.";
  return null;
}
export function nearDoubles(level:Level):Omit<NearDoubleTask,"id"|"level"|"skillId">{
  const candidates:AddPair[]=[];
  for(let small=2;small<=9;small++)for(const gap of level<3?[1]:[1,2]){
    if(small+gap<=10)candidates.push([small,small+gap]);
  }
  const first=pick(candidates),next=pick(candidates.filter(p=>p[0]!==first[0]&&p[0]+p[1]!==first[0]+first[1]));
  const order=(p:AddPair)=>shuffle(p) as AddPair;
  const ways=(p:AddPair)=>p.map(n=>{const b=doubleBridge(p,n);return n+" + "+n+(b.adjust>0?" + ":" − ")+Math.abs(b.adjust)+" = "+b.total;}).join(" oder ");
  return {format:"near-doubles",first:order(first),next:order(next),question:"Wie hilft dir eine Verdopplung bei zwei fast gleichen Zahlen?",
    hint:"Verdopple eine der Zahlen. Vergleiche die kopierte Reihe mit der anderen ursprünglichen Reihe.",
    solution:ways(first)+". Bei der neuen Aufgabe: "+ways(next)+"."};
}
