import {pick,randInt} from "./random";
import type {Level,RoundedReportTask} from "./types";

export type RoundedReportData={unit:10|100;limit:number;counts:[number,number];reported:number;noun:string};
export const roundValue=(value:number,unit:10|100)=>Math.floor((value+unit/2)/unit)*unit;
export function roundingRange(report:number,unit:10|100,limit:number){
  return [Math.max(0,report-unit/2),Math.min(limit,report+unit/2-1)] as const;
}
export function roundingIssue(task:RoundedReportData,transfer:boolean,fields:string[]){
  const expected=transfer?roundingRange(task.reported,task.unit,task.limit):task.counts.map(v=>roundValue(v,task.unit));
  for(let i=0;i<2;i++){
    if(/^\d+$/.test(fields[i])&&Number(fields[i])===expected[i])continue;
    if(transfer){
      const tried=Number(fields[i]);
      if(!/^\d+$/.test(fields[i])||tried>task.limit)return "Die genaue Anzahl liegt zwischen 0 und "+task.limit+". Wähle eine ganze Zahl innerhalb dieser Grenzen.";
      if(roundValue(tried,task.unit)!==task.reported)return "Runde deinen Vorschlag zur Probe. Kommt wirklich "+task.reported+" heraus?";
      return i===0?"Teste eine Zahl weniger. Wo beginnt der Bereich? Zähle höchstens bis null zurück.":"Teste eine Zahl mehr. Wo endet der Bereich? Beachte die größte zulässige Anzahl.";
    }
    const original=task.counts[i];
    return original%task.unit===task.unit/2?"Bei "+original+" sind beide Nachbarn gleich weit weg. Genau in der Mitte runden wir zum größeren Nachbarn.":"Prüfe Tag "+(i+1)+": Welcher benachbarte "+(task.unit===10?"Zehner":"Hunderter")+" liegt näher an "+original+"?";
  }
  if(!transfer&&(!/^\d+$/.test(fields[2])||Number(fields[2])!==expected[0]+expected[1]))return "Für den Überschlag addierst du deine beiden gerundeten Tageszahlen.";
  return null;
}
export function roundedReport(level:Level):Omit<RoundedReportTask,"id"|"level"|"skillId">{
  const unit=level<=2?10:level===3?100:pick([10,100] as const);
  const limit=level===1?100:level===2?300:1000;
  const draw=()=>Math.min(limit/2,randInt(1,Math.floor(limit/2/unit))*unit+pick([-unit/2,-1,0,1,unit/2-1]));
  const counts:[number,number]=[draw(),draw()];
  const anchors=Array.from({length:limit/unit+1},(_,i)=>i*unit).filter(a=>counts.every(n=>roundValue(n,unit)!==a));
  const reported=pick(anchors);
  const noun=pick(["Besuche in der Bücherei","verkaufte Lose","gesammelte Kronkorken"]);
  const digits=counts.map(n=>roundValue(n,unit));
  const [low,high]=roundingRange(reported,unit,limit);
  return {format:"rounded-report",unit,limit,counts,reported,noun,
    question:"Was verrät euch eine gerundete Zahl?",hint:"Prüfe die Abstände zu den beiden runden Nachbarn. Genau in der Mitte gilt der größere Nachbar.",
    solution:"Für beide Tage zusammen: ungefähr "+digits[0]+" + "+digits[1]+" = "+(digits[0]+digits[1])+". Zur Meldung „rund "+reported+"“ passen alle ganzen Zahlen von "+low+" bis "+high+"."};
}
