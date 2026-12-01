import {pick,randInt,shuffle} from "./random";
import type {CrossTableTask,Level} from "./types";

export type CrossTableData={clubs:string[];values:number[];holes:number[];askRow:number;askCols:number[]};
export type Direction="row"|"column";
export const className=(row:number)=>row===0?"3a":"3b";
export function lineOf(index:number,direction:Direction){
  if(direction==="column")return [index%3,index%3+3];
  const base=Math.floor(index/3)*3;
  return [base,base+1,base+2];
}
export const cellLabel=(task:CrossTableData,i:number)=>className(Math.floor(i/3))+" · "+task.clubs[i%3];
export function cellIssue(task:CrossTableData,remaining:number[],index:number,direction:Direction,answer:string){
  if(!remaining.includes(index))return "Suche ein noch leeres Feld.";
  const line=lineOf(index,direction);
  const unknown=line.filter(i=>remaining.includes(i));
  const unassigned=unknown.reduce((sum,i)=>sum+task.values[i],0);
  if(unknown.length>1&&unassigned>0)return "Hier fehlen noch zwei Zahlen. Nutze eine andere Summe oder starte an einem anderen Feld.";
  if(!/^\d+$/.test(answer)||Number(answer)!==task.values[index]){
    const total=line.reduce((s,i)=>s+task.values[i],0);
    return "In dieser "+(direction==="row"?"Zeile":"Spalte")+" sind es zusammen "+total+". Ziehe die schon bekannten Zahlen ab.";
  }
  return null;
}
export function questionCells(t:CrossTableData){return t.askCols.map(col=>col+t.askRow*3);}
export function combinedIssue(task:CrossTableData,marked:number[],answer:string){
  const wanted=questionCells(task);
  if(marked.length!==2||!wanted.every(i=>marked.includes(i)))return "Lies die Klasse und die beiden Angebote in der Frage. Markiere für jedes Angebot genau ein Feld in dieser Klassenzeile.";
  return /^\d+$/.test(answer)&&Number(answer)===wanted.reduce((sum,i)=>sum+task.values[i],0)?null:"Die markierten Felder passen. Addiere ihre beiden Zahlen.";
}
export function crossTable(level:Level):Omit<CrossTableTask,"id"|"level"|"skillId">{
  const clubs=shuffle(pick([["Töpfern","Tanzen","Gärtnern"],["Malen","Singen","Trommeln"],["Werken","Filzen","Theater"]]));
  const values=Array.from({length:2},()=>{
    const total=randInt(16,26),a=randInt(0,9),b=randInt(3,Math.min(11,total-a));
    return shuffle([a,b,total-a-b]);
  }).flat();
  const head=pick([0,1]),cols=shuffle([0,1,2]);
  const holes=[head*3+cols[0],head*3+cols[1],(1-head)*3+cols[1]].slice(0,level===1?1:level===2?2:3);
  const askRow=pick([0,1]),askCols=shuffle([0,1,2]).slice(0,2);
  const data={clubs,values,holes,askRow,askCols};
  const wanted=questionCells(data);
  return {...data,format:"cross-table",question:"Wo fehlen Zahlen in der AG-Liste?",hint:"Die Randzahlen zählen alle Kinder einer Klasse oder eines Angebots. Suche zuerst eine Zeile oder Spalte mit nur einer Lücke.",
    solution:holes.map(i=>cellLabel(data,i)+": "+values[i]).join("; ")+". Für die beiden gesuchten Gruppen: "+wanted.map(i=>values[i]).join(" + ")+" = "+wanted.reduce((s,i)=>s+values[i],0)+" Kinder."};
}
