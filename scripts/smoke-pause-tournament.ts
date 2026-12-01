import assert from "node:assert/strict";
import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {completeSchedule,eventTime,finalOpponent,pairTeams,scheduleIssue,TournamentRound} from "../src/game/pauseTournament";
import {activeProfileId,addProfile,createProfile,readSave,switchProfile} from "../src/game/state";
import {LabActivity} from "../src/screens/LabScreen";
const event={teams:["Füchse","Igel","Eulen","Hasen"],focus:0,start:10*60+50,duration:15};
const possible:number[][]=[];
for(let a=0;a<6;a++)for(let b=0;b<6;b++){
  const disjoint=pairTeams[a].every(t=>!pairTeams[b].includes(t));
  assert.equal(!scheduleIssue(event,[[a,b]]),disjoint);
  if(disjoint)possible.push([a,b]);
}
assert.equal(possible.length,6);
let plans=0;
for(const a of possible)for(const b of possible)for(const c of possible){
  const valid=new Set([...a,...b,...c]).size===6;
  assert.equal(!scheduleIssue(event,[a,b,c]),valid);
  if(valid)plans++;
}
assert.equal(plans,48);
for(const first of possible){
  const plan=completeSchedule(event,[first]);assert.deepEqual(plan[0],first);assert.equal(scheduleIssue(event,plan),null);
}
const data=new Map<string,string>();
const storage={getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>data.set(k,v)};
Object.defineProperty(globalThis,"window",{value:{localStorage:storage,sessionStorage:storage}});
createProfile({name:"Ada",pet:"funkel",petName:"Ivo"});
const owner=activeProfileId(),before=structuredClone(readSave());
for(const lateFirst of [1,4]){
  const round=new TournamentRound(owner,event),id=()=>round.state.task.id;
  const screen=()=>renderToStaticMarkup(createElement(LabActivity,{round,onBack(){},onReplay(){}}));
  assert.ok(screen().includes("Erste Runde festlegen"));
  round.submit(id(),{step:1,row:[5,0]});round.advance(id());
  assert.deepEqual(round.rows,[[5,0]]);assert.ok(screen().includes("Die Spiele eines Teams untersuchen"));
  round.submit(id(),{step:2,remaining:[[0,5],[1,4]]});assert.equal(round.state.status,"wrong");
  round.advance(id());round.submit(id(),{step:2,remaining:[[3,2],[4,1]]});round.advance(id());
  assert.deepEqual(round.rows,[[5,0],[3,2],[4,1]]);
  assert.ok(screen().includes("Feld 2")&&screen().includes("10:50"));
  assert.equal(finalOpponent(event,round.rows[2]),2);
  const prior=structuredClone(readSave());round.submit(id(),{step:3,first:lateFirst,opponent:1,hour:"11",minute:"05"});
  assert.equal(round.state.status,"ask");assert.deepEqual(readSave(),prior);
  round.submit(id(),{step:3,first:lateFirst,opponent:2,hour:"10",minute:"65"});assert.equal(round.state.status,"wrong");
  round.advance(id());round.submit(id(),{step:3,first:lateFirst,opponent:2,hour:"11",minute:"05"});
  const count=readSave().log.length;round.submit(id(),{step:3,first:lateFirst,opponent:2,hour:"11",minute:"05"});
  assert.equal(readSave().log.length,count);round.advance(id());
  assert.equal(round.state.status,"done");assert.equal(round.firstOnField,lateFirst);
  assert.ok(screen().includes("Euer Turnierplan steht!")&&screen().includes("11:05"));
}
assert.equal(eventTime(event.start+event.duration),"11:05");
const logs=readSave().log.slice(0,6);assert.equal(logs.filter(l=>l.s==="kombinatorik").length,4);
assert.equal(logs.filter(l=>l.s==="zeitspanne").length,2);
assert.deepEqual({...readSave(),log:before.log,mastery:before.mastery},before);
const fallback=new TournamentRound(owner,event);
const submitBad=()=>fallback.submit(fallback.state.task.id,{step:1,row:[0,1]});
submitBad();fallback.advance(fallback.state.task.id);submitBad();assert.ok(fallback.revealed.has(1));
fallback.advance(fallback.state.task.id);
const badRows=()=>fallback.submit(fallback.state.task.id,{step:2,remaining:[[],[]]});
badRows();fallback.advance(fallback.state.task.id);badRows();assert.ok(fallback.revealed.has(2));
assert.equal(scheduleIssue(event,fallback.rows),null);assert.equal(fallback.rows.length,3);
fallback.advance(fallback.state.task.id);
const saved=structuredClone(readSave());addProfile();createProfile({name:"Ben",pet:"funkel",petName:"Pio"});
const sibling=structuredClone(readSave());const stale=()=>fallback.submit(fallback.state.task.id,{step:3,first:0,opponent:1,hour:"11",minute:"05"});
stale();assert.deepEqual(readSave(),sibling);switchProfile(owner);fallback.close();stale();assert.deepEqual(readSave(),saved);
assert.deepEqual(new TournamentRound(owner,event).rows,[]);
console.log("Pausenturnier: 48 Spielpläne, persönliche erste Runde, Doppelspiel, beide Zeitfolgen, Auflösung und Profile geprüft.");
