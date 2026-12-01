import {pick,randInt,shuffle} from "./random";
import type {Level,WallLabTask} from "./types";
export type BaseRow=[number,number,number];
export type BrickChange={place:0|1|2;delta:number};
export const brickNames=["links","in der Mitte","rechts"] as const;
export const deltaText=(delta:number)=>(delta>0?"+":"−")+Math.abs(delta);
export function wallRows(base:BaseRow){
  const middle=[base[0]+base[1],base[1]+base[2]];
  return {middle,top:middle[0]+middle[1]};
}
export function changeBrick(base:BaseRow,{place,delta}:BrickChange):BaseRow{
  const result:BaseRow=[...base];result[place]+=delta;return result;
}
export function affectedMiddle(place:number){return [place===0||place===1,place===1||place===2];}
export function wallLab(level:Level):Omit<WallLabTask,"id"|"skillId"|"level">{
  const row=():BaseRow=>[randInt(2,2+level*3),randInt(2,2+level*3),randInt(2,2+level*3)];
  const base=row(),transfer=row();
  if(transfer.every((n,i)=>n===base[i]))transfer[2]++;
  const deltas=level<=2?[1,2]:[-2,-1,1,2,3];
  const options=([0,1,2] as const).flatMap(place=>deltas.map(delta=>({place,delta})));
  const target=wallRows(changeBrick(transfer,pick(options))).top;
  const valid=options.filter(c=>wallRows(changeBrick(transfer,c)).top===target);
  const rest=options.filter(c=>wallRows(changeBrick(transfer,c)).top!==target);
  const cards=shuffle([...shuffle(valid).slice(0,randInt(1,valid.length)),...shuffle(rest).slice(0,level<=2?2:3)]);
  return {format:"wall-lab",base,transfer,deltas,cards,target,
    question:"Was passiert oben, wenn du unten einen Stein veränderst?",
    hint:"Jeder Stein ist die Summe seiner zwei Nachbarn darunter. Verfolge beide Wege vom Grundstein aus.",
    solution:"Der mittlere Grundstein steckt in beiden Steinen darüber. Eine Änderung in der Mitte wirkt deshalb zweimal auf die Spitze."};
}
