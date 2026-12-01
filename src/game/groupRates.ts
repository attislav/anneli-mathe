import {pick,randInt,shuffle} from "./random";
import type {GroupRateTask,Level} from "./types";

export type Rate={name:string;once:number;each:number};
export type GroupRateData={activity:string;rates:Rate[];initial:number;changed:number};
export const rateTotal=(rate:Rate,children:number)=>rate.once+rate.each*children;
export function cheaper(totals:number[]){return totals[0]===totals[1]?2:totals[0]<totals[1]?0:1;}
export function rateIssue(task:GroupRateData,second:boolean,entries:string[],choice:number){
  const count=second?task.changed:task.initial;
  const totals=task.rates.map(rate=>rateTotal(rate,count));
  for(const [i,rate] of task.rates.entries()){
    if(!/^\d+$/.test(entries[i])||Number(entries[i])!==totals[i]){
      if(second)return "Beim Angebot "+rate.name+" bleibt der Gruppenpreis gleich. Für jedes Kind, das dazukommt oder fehlt, ändert sich nur sein Kinderpreis.";
      if(Number(entries[i])===count*(rate.once+rate.each)&&rate.once>0)return "Den Gruppenpreis zahlt ihr zusammen nur einmal. Nur der Kinderpreis kommt für jedes Kind dazu.";
      return "Schau auf "+rate.name+": "+count+" Kinder zahlen je "+rate.each+" €. Danach kommt der einmalige Gruppenpreis dazu.";
    }
  }
  return choice===cheaper(totals)?null:totals[0]===totals[1]?"Vergleiche deine beiden Beträge. Bei gleichem Preis passen beide Angebote.":"Beide Rechnungen stimmen. Welcher Gesamtbetrag ist kleiner?";
}
export function groupRates(level:Level):Omit<GroupRateTask,"id"|"level"|"skillId">{
  const activity=pick(["Töpferkurs","Druckwerkstatt","Tanzkurs","Filzwerkstatt"]);
  const equalAt=randInt(level<=2?4:7,level<=2?7:12);
  const low=randInt(1,level<=2?3:5),difference=randInt(1,level<=2?2:4);
  const basic=level>=4?randInt(2,8):0;
  const rates=shuffle([{once:basic,each:low+difference},{once:basic+equalAt*difference,each:low}])
    .map((rate,i)=>({...rate,name:i===0?"Sonne":"Mond"}));
  const offsets=shuffle(level<=2?[-1,0,1]:[-3,-2,-1,0,1,2,3]);
  const initial=equalAt+offsets[0],changed=equalAt+offsets[1];
  const costs=(n:number)=>rates.map(r=>rateTotal(r,n));
  const result=(n:number)=>{const a=costs(n);return a[0]===a[1]?"Beide kosten gleich viel.":rates[cheaper(a)].name+" ist günstiger.";};
  return {format:"group-rates",activity,rates,initial,changed,
    question:"Ihr plant einen Besuch: "+activity+". Welches Angebot ist für eure Gruppe günstiger? Oder kosten beide gleich viel?",
    hint:"Rechne für jedes Angebot: Kinderzahl mal Kinderpreis plus einmaliger Gruppenpreis.",
    solution:[initial,changed].map(n=>n+" Kinder: "+costs(n).map((sum,i)=>rates[i].name+" "+sum+" €").join(", ")+". "+result(n)).join(" ")};
}
