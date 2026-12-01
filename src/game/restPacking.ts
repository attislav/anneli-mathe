import {pick,randInt} from "./random";
import type {Level,RestPackTask} from "./types";
export type RestPackData={size:number;total:number;nextTotal:number;slipFull:number;slipRest:number};
export const packCounts=(total:number,size:number)=>({full:Math.floor(total/size),rest:total%size});
export function remainingPieces(t:RestPackData,batches:number[]){return t.total-t.size*batches.reduce((a,b)=>a+b,0);}
export function slipReason(t:RestPackData):"sum"|"rest"|"ok"{
  if(t.slipFull*t.size+t.slipRest!==t.nextTotal)return "sum";
  return t.slipRest>=t.size?"rest":"ok";
}
export const reasonLabels={ok:"Summe und Rest passen.",sum:"Die Stückzahlen ergeben zusammen eine andere Menge.",rest:"Die Summe passt. Aus dem Rest wird noch mindestens eine volle Tüte."};
export function slipIssue(t:RestPackData,reason:keyof typeof reasonLabels,full:string,rest:string){
  const wanted=slipReason(t),correct=packCounts(t.nextTotal,t.size);
  if(reason!==wanted)return "Prüfe zwei Dinge: Ergeben volle Tüten plus lose Stücke die Lieferung? Ist der Rest kleiner als eine Tütenfüllung?";
  if(!/^\d+$/.test(full)||!/^\d+$/.test(rest)||Number(full)!==correct.full||Number(rest)!==correct.rest){
    if(Number(full)*t.size+Number(rest)===t.nextTotal&&Number(rest)>=t.size)return "Die Gesamtzahl stimmt. Packe aus den übrigen Stücken noch eine ganze Tüte.";
    return "Notiere alle vollständig gefüllten Tüten und die Stücke, die danach lose bleiben.";
  }
  return null;
}
export function restPacking(level:Level):Omit<RestPackTask,"id"|"level"|"skillId">{
  const size=pick(level===1?[2,3,5]:level<=3?[3,4,5,6]:[3,4,6,7,8,9]);
  const max=level===1?8:level===2?14:level===3?24:48;
  const total=Math.max(1,randInt(level===1?1:0,max)*size+randInt(0,size-1));
  const nextFull=pick(Array.from({length:max},(_,i)=>i+1).filter(n=>n!==Math.floor(total/size)));
  const nextRest=randInt(0,size-1),nextTotal=nextFull*size+nextRest;
  const error=pick(["ok","rest","sum"]);
  const loose=error==="rest"?randInt(1,Math.min(2,nextFull)):0;
  const slipFull=nextFull-loose,slipRest=error==="sum"?(nextRest+1)%size:nextRest+loose*size;
  const t={size,total,nextTotal,slipFull,slipRest};
  const first=packCounts(total,size);
  return {...t,format:"rest-packing",question:"Wie viele Tüten werden ganz voll? Was bleibt lose?",
    hint:"Fülle mehrere ganze Tüten auf einmal. Wenn weniger als eine Füllung übrig ist, hast du den Rest gefunden.",
    solution:total+" = "+first.full+" × "+size+" + "+first.rest+". Neuer Lieferschein: "+reasonLabels[slipReason(t)]+" Richtig ist "+nextTotal+" = "+nextFull+" × "+size+" + "+nextRest+"."};
}
