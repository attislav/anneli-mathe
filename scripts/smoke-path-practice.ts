import assert from "node:assert/strict";
import { PathSkillRound, isPathSkill, pathSkillHref, pathTopics } from "../src/game/pathPractice";
import { activeProfileId, addProfile, createProfile, readSave, setGrade, switchProfile, worldGate } from "../src/game/state";
import { gradeWorlds } from "../src/game/worlds";

const storage=new Map<string,string>();
const store={getItem:(key:string)=>storage.get(key)??null,setItem:(key:string,v:string)=>storage.set(key,v)};
Object.defineProperty(globalThis,"window",{value:{localStorage:store,sessionStorage:store}});
createProfile({name:"Ada",pet:"funkel",petName:"Pip"},[],{},2);
const owner=activeProfileId();
for(const grade of [2,3] as const) {
  const ids=pathTopics(grade).flatMap(g=>g.topics.map(t=>t.id));
  const expected=new Set(gradeWorlds(grade).flatMap(w=>w.nodes.flatMap(n=>n.skills)));
  assert.equal(ids.length,expected.size);
  assert.deepEqual(new Set(ids),expected);
  for(const id of ids)assert.equal(new URL(pathSkillHref(id),"https://app.test").searchParams.get("k"),id);
}
assert.ok(pathTopics(2,"Muenzen").length>0);
assert.ok(pathTopics(2,"Münzen").length>0);
assert.equal(isPathSkill(2,"__proto__"),false);
for(const [query,id] of [["plus","spaltenPlus"],["plus","schriftPlus"],["minus","spaltenMinus"],["minus","schriftMinus"],["mal","teilprodukte"],["teilen","teilquotienten"]]){
  assert.ok(pathTopics(3,query).some(group=>group.topics.some(topic=>topic.id===id)));
}
assert.ok(pathTopics(2,"1x1").some(group=>group.topics.some(topic=>topic.id==="malReihen")));
const port=gradeWorlds(2).find(w=>w.id==="hafen")!;
const before=readSave();
assert.equal(worldGate(before,port).open,false);
const round=PathSkillRound.start(owner,"geldZaehlen",5)!;
assert.ok(round);
for(let n=1;n<=5;n++) {
  const id=round.state.task.id;
  assert.equal(round.state.task.skillId,"geldZaehlen");
  if(n===1){round.answer(id,false);round.advance(id);}
  round.answer(id,true);round.advance(id);
}
assert.equal(round.state.firstRight,4);
assert.equal(readSave().log.length,before.log.length+5);
assert.deepEqual({...readSave(),log:before.log,mastery:before.mastery},before);
assert.ok(round.replay());
const unfinished=PathSkillRound.start(owner,"geldZaehlen",1)!;
assert.ok(!PathSkillRound.start(owner,"spaltenPlus",1));
setGrade(owner,3);
assert.ok(PathSkillRound.start(owner,"spaltenPlus",1));
unfinished.answer(unfinished.state.task.id,true);
assert.equal(unfinished.state.status,"ask");
setGrade(owner,2);
addProfile();createProfile({name:"Ben",pet:"drachi",petName:"Bob"});
unfinished.answer(unfinished.state.task.id,true);
assert.equal(readSave().log.length,0);
switchProfile(owner);unfinished.close();
assert.equal(unfinished.replay(),null);
assert.equal(unfinished.answer(unfinished.state.task.id,true).status,"ask");
console.log("Alle Pfadkompetenzen, freie Wahl gesperrter Themen, Abbruch, Erstwerte, Pfadgrenzen und Kinderprofile geprüft.");
