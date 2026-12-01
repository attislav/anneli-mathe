import assert from "node:assert/strict";
import {ArcadeClock} from "../src/game/arcadeClock";
import {FLIGHTS,rocketFlight} from "../src/game/starRocket";
import {activeProfileId,addProfile,createProfile,readSave,updateSettings} from "../src/game/state";

const data=new Map<string,string>();
const storage={getItem:(key:string)=>data.get(key)??null,setItem:(key:string,value:string)=>data.set(key,value)};
Object.defineProperty(globalThis,"window",{value:{localStorage:storage,sessionStorage:storage}});
createProfile({name:"Ada",pet:"funkel",petName:"Pip"});
updateSettings({arcadeMinutes:1});
const clock=new ArcadeClock(activeProfileId(),500);
assert.equal(clock.sync(1400),false);
assert.equal(readSave().today.arcadeSeconds,0);
assert.equal(clock.sync(3500),false);
assert.equal(readSave().today.arcadeSeconds,3);
clock.sync(3500);clock.sync(4000,true);clock.sync(4000,true);
assert.equal(readSave().today.arcadeSeconds,4);
clock.pause(4500);clock.pause(4550);clock.sync(80000);
assert.equal(readSave().today.arcadeSeconds,4);
clock.resume(90000);clock.resume(91000);clock.sync(93000);
assert.equal(readSave().today.arcadeSeconds,7);
clock.pause(93250);assert.equal(readSave().today.arcadeSeconds,8);
clock.sync(900000);assert.equal(readSave().today.arcadeSeconds,8);
clock.resume(900000);
assert.ok(clock.sync(1020000));
assert.equal(readSave().today.arcadeSeconds,60);
addProfile();createProfile({name:"Emil",pet:"funkel",petName:"Mio"});
assert.equal(clock.sync(200500),false);
assert.equal(readSave().today.arcadeSeconds,0);

for(let round=0;round<150;round++)for(let index=0;index<FLIGHTS;index++){
  const flight=rocketFlight(index);
  assert.ok(flight.low>=0&&flight.high<=100&&flight.high-flight.low===20);
  assert.ok([flight.start,flight.target].every(n=>Number.isInteger(n)&&n>=flight.low&&n<=flight.high));
  assert.ok(flight.start!==flight.target);
  if(index===0)assert.ok(flight.start<flight.target);
  if(index===1)assert.ok(flight.start>flight.target);
  // Alle Ziele sind auf mehr als einem Weg erreichbar, auch am Rand.
  const pathCount=(steps:number[])=>{
    let current=flight.start;
    return steps.every(step=>{
      current+=step;
      return flight.jumps.includes(step)&&current>=flight.low&&current<=flight.high;
    })&&current===flight.target;
  };
  const sign=Math.sign(flight.target-flight.start),distance=Math.abs(flight.target-flight.start);
  assert.ok(pathCount(Array(distance).fill(sign)));
  const side=flight.start===flight.high?-1:1;
  assert.ok(pathCount([side,-side,...Array(distance).fill(sign)]));
}
console.log("Raketenflüge, Skala, alternative Flugwege, Tageslimit und Geschwisterprofil geprüft.");
