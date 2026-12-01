import {pick,randInt} from "./random";
import type {WalkTask,Level} from "./types";

export type WalkData={places:string[];startPost:number;middlePost:number;oldLast:number;detourLeg:0|1;detourFirst:number;measured:number};
export function kmAndM(metres:number){
  const km=Math.floor(metres/1000),m=metres%1000;
  if(!km)return `${m} m`;
  return m?`${km} km ${m} m`:`${km} km`;
}
export function walkParts(walk:WalkData){
  const first=walk.middlePost-walk.startPost;
  const kept=walk.detourLeg===0?walk.oldLast:first;
  return {first,direct:first+walk.oldLast,kept,missing:walk.measured-kept-walk.detourFirst};
}
const isNumber=(value:string)=>/^\d+$/.test(value);
export function firstWalkIssue(walk:WalkData,first:string,km:string,m:string){
  const parts=walkParts(walk);
  if(!isNumber(first)||Number(first)!==parts.first)return "Beide Pfosten zählen vom selben Anfang. Gesucht ist nur der Weg zwischen ihnen.";
  if(!isNumber(km)||!isNumber(m))return "Trage Kilometer und übrige Meter ein. Auch null ist möglich.";
  if(Number(km)*1000+Number(m)!==parts.direct)return `Zähle zu den ersten ${parts.first} m die Strecke bis zur Station „${walk.places[2]}“ dazu. 1000 m ergeben 1 km.`;
  if(Number(m)>=1000)return "Die Länge stimmt. Bündele je 1000 Meter zu einem weiteren Kilometer.";
  return null;
}
export function detourIssue(walk:WalkData,replaced:number,entry:string){
  if(replaced!==walk.detourLeg)return `Die Umleitung zweigt bei der Station „${walk.places[walk.detourLeg]}“ ab. Welcher alte Abschnitt fällt dadurch weg?`;
  if(!isNumber(entry)||Number(entry)!==walkParts(walk).missing)
    return `Ein Abschnitt mit ${walkParts(walk).kept} m bleibt erhalten. Dazu kommen ${walk.detourFirst} m bis zur Station „${walk.places[3]}“. Was fehlt zur gemessenen Gesamtlänge?`;
  return null;
}
export function kilometreWalk(level:Level):Omit<WalkTask,"id"|"level"|"skillId">{
  const places=pick([["Waldtor","Brücke","Aussichtsturm","Mühle"],["Campingplatz","See","Burg","Wiese"],["Bahnhof","Park","Museum","Markt"]]);
  const unit=level===1?250:level===2?100:level===3?50:25;
  const maxSteps=Math.floor(1000/unit);
  const first=level===1?pick([500,750,1000]):randInt(3,maxSteps)*unit;
  // Das erste Stück endet genau am oder hinter dem nächsten Kilometerpfosten.
  const before=randInt(1,first/unit)*unit;
  const middleKm=randInt(1,level<=2?3:8)*1000;
  const startPost=middleKm-before,middlePost=startPost+first;
  const oldLast=randInt(2,Math.max(3,Math.floor(750/unit)))*unit;
  const extra=pick([1,2,3])*unit;
  const detourLeg=pick([0,1] as const);
  const replaced=detourLeg===0?first:oldLast;
  const kept=detourLeg===0?oldLast:first;
  const detourLength=replaced+extra;
  const detourFirst=randInt(1,detourLength/unit-1)*unit;
  const measured=kept+detourLength;
  const walk={places,startPost,middlePost,oldLast,detourLeg,detourFirst,measured};
  return {...walk,format:"kilometre-walk",question:`Wie lang ist euer Wanderweg? Ihr folgt den Stationen ${places[0]} → ${places[1]} → ${places[2]}.`,
    hint:"Die Kilometerpfosten zeigen die Entfernung vom Anfang des Wanderwegs. Ein Kilometer sind 1000 Meter.",
    solution:`Zwischen den Pfosten liegen ${first} m. Der erste Plan ist ${kmAndM(first+oldLast)} lang. Auf der Umleitung fehlen ${measured} − ${kept} − ${detourFirst} = ${detourLength-detourFirst} m.`};
}
