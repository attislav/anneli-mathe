import {pick,randInt} from "./random";
import type {Level,ScaleMapTask} from "./types";
export type GridPoint=[number,number];
export type ScaleMapData={oldUnit:number;newUnit:number;oldGate:GridPoint;newGate:GridPoint;oldTree:GridPoint;oldPond:GridPoint;benchDistance:number};
export const samePoint=(a:GridPoint|null,b:GridPoint)=>a!==null&&a[0]===b[0]&&a[1]===b[1];
export const pointText=(p:GridPoint)=>"Spalte "+p[0]+", Zeile "+p[1];
export function newPosition(task:ScaleMapData,old:GridPoint):GridPoint{
  return [task.newGate[0]+(old[0]-task.oldGate[0])*task.oldUnit/task.newUnit,
    task.newGate[1]+(old[1]-task.oldGate[1])*task.oldUnit/task.newUnit];
}
export function mapRoute(task:ScaleMapData){
  const tree=newPosition(task,task.oldTree),pond=newPosition(task,task.oldPond);
  const bench=pond.map((p,i)=>p+Math.sign(tree[i]-p)*task.benchDistance/task.newUnit) as GridPoint;
  const length=(Math.abs(tree[0]-task.newGate[0])+Math.abs(tree[1]-task.newGate[1])+Math.abs(pond[0]-tree[0])+Math.abs(pond[1]-tree[1]))*task.newUnit;
  return {tree,pond,bench,length};
}
export function mapIssue(task:ScaleMapData,tree:GridPoint|null,pond:GridPoint|null){
  const expected=mapRoute(task);
  if(!samePoint(tree,expected.tree))return "Starte am Tor des neuen Plans. Welchen Abstand hat der Baum vom Tor in Metern? Wie viele neue Gitterschritte sind das?";
  if(!samePoint(pond,expected.pond))return "Der Baum stimmt. Gehe von ihm in dieselbe Richtung wie im alten Plan. Rechne den Abstand zum Teich mit der neuen Skala um.";
  return null;
}
export function benchIssue(task:ScaleMapData,bench:GridPoint|null,length:string){
  const expected=mapRoute(task);
  if(!samePoint(bench,expected.bench))return "Starte beim Teich und gehe in Richtung Baum. Ein Schritt im neuen Plan bedeutet "+task.newUnit+" m.";
  if(!/^\d+$/.test(length)||Number(length)!==expected.length)return "Zähle die beiden Wegstücke vom Tor über den Baum bis zum Teich. Rechne die Gitterschritte in Meter um.";
  return null;
}
export function scaleMap(level:Level):Omit<ScaleMapTask,"id"|"level"|"skillId">{
  const factor=level<=2?2:pick([2,3]),small=level<=2?1:pick([1,2]);
  const finer=level===1||pick([true,false]);
  const oldUnit=finer?small*factor:small,newUnit=finer?small:small*factor;
  const first=randInt(1,Math.floor(6/factor)),last=randInt(2,Math.floor(6/factor));
  const vertical=pick([true,false]),sx=pick([-1,1]),sy=pick([-1,1]);
  function placement(mult:number){
    const dx=(vertical?last:first)*mult,dy=(vertical?first:last)*mult;
    const gx=randInt(0,6-dx)+(sx<0?dx:0),gy=randInt(0,6-dy)+(sy<0?dy:0);
    const gate:GridPoint=[gx,gy],tree:GridPoint=vertical?[gx,gy+sy*dy]:[gx+sx*dx,gy];
    return {gate,tree,pond:[gx+sx*dx,gy+sy*dy] as GridPoint};
  }
  const old=placement(finer?1:factor),next=placement(finer?factor:1);
  const benchDistance=randInt(1,last*(finer?factor:1)-1)*newUnit;
  const t={oldUnit,newUnit,oldGate:old.gate,newGate:next.gate,oldTree:old.tree,oldPond:old.pond,benchDistance};
  const r=mapRoute(t);
  return {...t,format:"scale-map",question:"Zeichne den Gartenweg in einen Plan mit anderer Skala.",
    hint:"Im Gelände bleiben Richtung und Entfernung gleich. Die beiden Pläne benutzen verschieden viele Meter pro Gitterschritt.",
    solution:"Auf dem neuen Plan: Baum bei "+pointText(r.tree)+", Teich bei "+pointText(r.pond)+", Bank bei "+pointText(r.bench)+". Der Weg ist "+r.length+" m lang."};
}
