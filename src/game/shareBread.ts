import {pick,randInt} from "./random";
import type {BreadTask,Level} from "./types";
export type BreadData={loaves:number;guests:number;newGuests:number;stored:number};
export type Portion=[number,number,number]; // ganz, halb, viertel
export type Serving={tray:Portion;plates:Portion[]};
export const units=[4,2,1] as const;
export const pieceNames=["Ganzes Brot","Halbes Brot","Viertelbrot"];
export const quarterCount=(p:Portion)=>p.reduce((s,n,i)=>s+n*units[i],0);
export const servingStart=(t:BreadData):Serving=>({tray:[t.loaves,0,0],plates:Array.from({length:t.guests},()=>[0,0,0])});
export type ServingMove={type:"cut";size:0|1}|{type:"serve"|"return";size:0|1|2;plate:number}|{type:"everyone";size:0|1|2};
export function movePiece(before:Serving,action:ServingMove):Serving{
  const {size}=action;
  const next:Serving={tray:[...before.tray],plates:before.plates.map(p=>[...p])};
  if(action.type==="cut"){
    if(!next.tray[size])return before;
    next.tray[size]--;next.tray[size+1]+=2;
  }else if(action.type==="everyone"){
    if(next.tray[size]<next.plates.length)return before;
    next.tray[size]-=next.plates.length;for(const p of next.plates)p[size]++;
  }else{
    const plate=next.plates[action.plate];if(!plate)return before;
    const source=action.type==="serve"?next.tray:plate,to=action.type==="serve"?plate:next.tray;
    if(!source[size])return before;
    source[size]--;to[size]++;
  }
  return next;
}
export function shareIssue(t:BreadData,state:Serving){
  if(quarterCount(state.tray)>0)return "Im Vorrat liegt noch Brot. Verteile auch die übrigen Stücke. Du kannst ganze und halbe Brote teilen.";
  const amounts=state.plates.map(quarterCount),expected=t.loaves*4/t.guests;
  const short=amounts.findIndex(n=>n<expected),large=amounts.findIndex(n=>n>expected);
  if(short>=0&&large>=0)return "Vergleiche Teller "+(short+1)+" mit Teller "+(large+1)+". Sie sollen gleich viel Brot bekommen. Die Stücke dürfen verschieden aussehen.";
  if(amounts.length!==t.guests||amounts.some(n=>n!==expected))return "Prüfe, ob wirklich alle Brote auf den Tellern verteilt sind.";
  return null;
}
export function breadNeeds(t:BreadData){
  const each=t.loaves*4/t.guests;
  return {each,missing:Math.max(0,each*t.newGuests-t.stored)};
}
export function guestIssue(t:BreadData,each:string,missing:string){
  const correct=breadNeeds(t);
  if(!/^\d+$/.test(each)||Number(each)!==correct.each)return "Stelle dir einen der Teller nur aus Viertelstücken vor. Ein ganzes Brot sind vier Viertel, ein halbes sind zwei.";
  if(!/^\d+$/.test(missing)||Number(missing)!==correct.missing)return "Rechne die Viertelstücke für alle neuen Gäste zusammen. Ziehe die schon vorhandenen Stücke ab. Reichen sie, fehlen null.";
  return null;
}
export function shareBread(level:Level):Omit<BreadTask,"id"|"level"|"skillId">{
  const guests=level<=2?2:4,loaves=pick(level===1?[1,3]:level===2?[2,3,5]:[2,3,4,5,6,7]);
  const newGuests=level<=2?2:pick([2,3]),need=4*loaves/guests*newGuests;
  const stored=pick([need,need+randInt(1,3),randInt(0,need-1)]);
  const data={loaves,guests,newGuests,stored},result=breadNeeds(data);
  return {...data,format:"share-bread",question:"Wie teilt ihr die Fladenbrote gerecht?",
    hint:"Du kannst ein ganzes Brot in zwei Hälften teilen und jede Hälfte in zwei Viertel. Am Ende soll jeder Teller gleich viel Brot enthalten.",
    solution:"Jeder Teller entspricht "+result.each+" Viertelstücken. Die neuen Gäste brauchen "+need+" Viertelstücke. Es fehlen "+result.missing+"."};
}
