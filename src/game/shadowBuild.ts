import {pick} from "./random";
import {directions,silhouette,towerTotal} from "./tower";
import type {Level,ShadowTask,TowerTask} from "./types";

type Side = TowerTask["side"];
export type ShadowProblem = {limit:number; sides:[Side,Side]; views:number[][]};
type Group = {views:number[][]; buildings:number[][]};
const cache = new Map<string,Group[]>();
export function shadowGroups(limit:number,sides:[Side,Side]) {
  const key=[limit,...sides].join(":");
  const cached=cache.get(key);
  if(cached)return cached;
  const groups=new Map<string,Group>();
  for(let code=0;code<(limit+1)**4;code++){
    const heights=Array.from({length:4},(_,i)=>Math.floor(code/(limit+1)**i)%(limit+1));
    const views=sides.map(side=>silhouette(heights,side));
    const signature=views.flat().join(",");
    const group=groups.get(signature)??{views,buildings:[]};
    group.buildings.push(heights);
    groups.set(signature,group);
  }
  const suitable=[...groups.values()].filter(g=>new Set(g.buildings.map(towerTotal)).size>=2);
  cache.set(key,suitable);
  return suitable;
}
export function otherBuilding(task:ShadowProblem,first?:number[]){
  const group=shadowGroups(task.limit,task.sides).find(g=>g.views.flat().join()===task.views.flat().join())!;
  const original=first??group.buildings[0];
  const alternatives=group.buildings.filter(b=>towerTotal(b)!==towerTotal(original));
  return {original,alternative:alternatives[0]};
}
export function buildingIssue(task:ShadowProblem,heights:number[],target?:number){
  if(heights.length!==4||heights.some(n=>!Number.isInteger(n)||n<0||n>task.limit))return "Prüfe die Höhe jedes Stapels.";
  for(const [index,side] of task.sides.entries()){
    const wrong=silhouette(heights,side).findIndex((n,i)=>n!==task.views[index][i]);
    if(wrong!==-1)return "Schau "+directions[side].text+" auf "+directions[side].halves[wrong]+". Nur der höchste Stapel ist dort im Schatten sichtbar.";
  }
  if(target!==undefined&&towerTotal(heights)!==target)return "Die Schatten passen. Zähle jetzt die Würfel aller vier Stapel zusammen.";
  return null;
}
export function shadowBuild(level:Level):Omit<ShadowTask,"id"|"skillId"|"level">{
  const limit=level<=2?2:level<=4?3:4;
  const sides:[Side,Side]=[level<=2?"south":pick(["south","north"] as const),level<=2?"west":pick(["east","west"] as const)];
  const {views}=pick(shadowGroups(limit,sides));
  return {limit,sides,views,format:"shadow-build",question:"Können zwei verschiedene Würfelbauten die gleichen Schatten werfen?",
    hint:"Jeder Schatten zeigt nur den höchsten Stapel in seiner Blicklinie. Dahinter können Würfel verborgen sein.",
    solution:"Vergleiche die beiden Höhenpläne unten. An mindestens einem Feld stehen verschieden viele Würfel. Beide Ansichten bleiben gleich."};
}
