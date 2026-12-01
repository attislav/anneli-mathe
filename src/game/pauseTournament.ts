import {LabSession} from "./lab";
import {pick,shuffle,uid} from "./random";
import {activeProfileId} from "./state";
import type {TournamentTask} from "./types";

export type Tournament={teams:string[];focus:number;start:number;duration:number};
// Zahlen 0..5 stehen für ungeordnete Begegnungen. Auch die beiden Felder dürfen getauscht werden.
export const pairTeams:readonly (readonly [number,number])[]=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];
export function pairName(event:Tournament,pair:number){
  return pairTeams[pair].map(team=>event.teams[team]).join(" – ");
}
export function eventTime(minutes:number){
  return Math.floor(minutes/60)+":"+String(minutes%60).padStart(2,"0");
}
export function newTournament():Tournament{
  return {teams:shuffle(["Füchse","Igel","Eulen","Hasen","Luchse","Otter"]).slice(0,4),
    focus:pick([0,1,2,3]),start:pick([9*60+45,10*60+20,10*60+50,11*60+40]),duration:pick([5,10,15])};
}
export function scheduleIssue(event:Tournament,rows:number[][]){
  const used=new Set<number>();
  for(const [index,row] of rows.entries()){
    if(row.length!==2||row.some(pair=>!Number.isInteger(pair)||!pairTeams[pair]))return "Wähle für jedes Feld eine Begegnung.";
    const players=row.flatMap(pair=>[...pairTeams[pair]]);
    const duplicate=players.find((team,i)=>players.indexOf(team)!==i);
    if(duplicate!==undefined)return "Runde "+(index+1)+": Die "+event.teams[duplicate]+" sind gleichzeitig auf beiden Feldern eingeteilt.";
    for(const pair of row){
      if(used.has(pair))return pairName(event,pair)+" steht schon in einer früheren Runde. Suche ein anderes Team als Gegner.";
      used.add(pair);
    }
  }
  return null;
}
export function completeSchedule(event:Tournament,first:number[][]){
  const rows=first.map(row=>[...row]);
  while(rows.length<3){
    let chosen:number[]|undefined;
    for(let i=0;i<6&&!chosen;i++)for(let j=i+1;j<6&&!chosen;j++){
      if(!scheduleIssue(event,[...rows,[i,j]]))chosen=[i,j];
    }
    if(!chosen)throw new Error("Unvollständiger Turnierplan ohne mögliche Fortsetzung.");
    rows.push(chosen);
  }
  return rows;
}
export function finalOpponent(event:Tournament,last:number[]){
  const pair=last.find(p=>pairTeams[p].includes(event.focus))!;
  return pairTeams[pair].find(team=>team!==event.focus)!;
}
type Entry={step:1;row:number[]}|{step:2;remaining:number[][]}|{step:3;first:number;opponent:number;hour:string;minute:string};
export class TournamentRound extends LabSession{
  rows:number[][]=[];
  firstOnField:number|null=null;
  readonly revealed=new Set<number>();
  private closed=false;
  constructor(owner:string,readonly event=newTournament()){
    super(owner,3,number=>{
      const task:TournamentTask={id:uid(),format:"pause-tournament",level:number===2?2:1,skillId:number===3?"zeitspanne":"kombinatorik",
        question:["Wer spielt in der ersten Runde?","Wie schafft ihr jede Begegnung genau einmal?","Ein Feld fällt aus. Wie spielt ihr die letzte Runde?"][number-1],
        hint:number===3?"Alle Spiele dauern gleich lang. Das zweite Spiel startet direkt nach dem ersten.":"Ein Team kann jeweils nur auf einem Feld spielen. Es soll jeden Gegner genau einmal treffen.",
        solution:"Im Turnierplan siehst du eine passende Lösung."};
      return task;
    });
  }
  close(){this.closed=true;}
  submit(id:string,entry:Entry){
    const {task,number,status}=this.state;
    if(this.closed||activeProfileId()!==this.owner||entry.step!==number||id!==task.id||status!=="ask")return this.state;
    let issue:string|null=null;
    if(entry.step===1)issue=scheduleIssue(this.event,[entry.row]);
    else if(entry.step===2)issue=entry.remaining.length!==2?"Plane auch die letzte Runde.":scheduleIssue(this.event,[this.rows[0],...entry.remaining]);
    else{
      const later=this.event.start+this.event.duration;
      // Reihenfolge und Gegner werden vorher unbewertet am Spielplan geklärt.
      if(!this.rows[2].includes(entry.first)||entry.opponent!==finalOpponent(this.event,this.rows[2]))return this.state;
      if(!/^\d{1,2}$/.test(entry.hour)||!/^\d{1,2}$/.test(entry.minute)||Number(entry.hour)!==Math.floor(later/60)||Number(entry.minute)!==later%60)
        issue="Das erste Spiel beginnt um "+eventTime(this.event.start)+" Uhr und dauert "+this.event.duration+" Minuten. Dann beginnt auf demselben Feld das zweite Spiel.";
    }
    const next=super.answer(id,!issue,issue??undefined);
    if(next.status!=="right"&&next.status!=="reveal")return next;
    if(issue)this.revealed.add(number);
    if(entry.step===1)this.rows=[issue?completeSchedule(this.event,[])[0]:[...entry.row]];
    else if(entry.step===2)this.rows=issue?completeSchedule(this.event,this.rows):[this.rows[0],...entry.remaining.map(row=>[...row])];
    else this.firstOnField=this.rows[2].includes(entry.first)?entry.first:this.rows[2][0];
    return next;
  }
}
