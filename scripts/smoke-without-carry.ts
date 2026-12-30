import assert from "node:assert/strict";
import { PathSkillRound, pathTopics } from "../src/game/pathPractice";
import { activeProfileId, createProfile, readSave } from "../src/game/state";
import { stages, noCarrySkill } from "../src/game/withoutCarry";
import { findNode } from "../src/game/worlds";

const storage = new Map<string,string>();
const store = {getItem:(key:string)=>storage.get(key)??null,setItem:(key:string,v:string)=>storage.set(key,v)};
Object.defineProperty(globalThis,"window",{value:{localStorage:store,sessionStorage:store}});
createProfile({name:"Ada",pet:"funkel",petName:"Pip"},[],{},2);
const owner=activeProfileId();
const before=readSave();
assert.ok(pathTopics(2,"ohne Zehnerübergang").some(group=>group.topics.some(t=>t.id===noCarrySkill.id)));
assert.equal(findNode("strand-ohne")?.node.skills[0],noCarrySkill.id);
for(const {level} of stages) for(const mode of ["plus","minus","mixed"] as const) {
  const first=PathSkillRound.fixedHundred(owner,{level,mode})!;
  for(let n=0;n<10;n++){
    const round=n===0?first:first.replay()!;
    const seen=new Set<string>();
    for(let i=0;i<10;i++){
      const {task}=round.state;
      assert.ok((task.format==="input" || task.format==="choice") && task.term);
      assert.equal(task.level,level);
      assert.ok(!seen.has(task.term));
      seen.add(task.term);
      const [left,sign,right]=task.term.split(" ");
      const a=Number(left), b=Number(right);
      const plus=mode==="plus" || (mode==="mixed" && i%2===0);
      assert.equal(sign,plus?"+":"−");
      assert.ok(a>=10 && a<=99 && b>0);
      assert.equal(b<10,level===2);
      assert.equal(b%10===0,level===3);
      assert.ok(plus?a%10+b%10<10:a%10>=b%10);
      assert.equal(Number(task.answer),plus?a+b:a-b);
      assert.ok(Number(task.answer)>=0 && Number(task.answer)<=100);
      round.answer(task.id,true);
      round.advance(task.id);
    }
    assert.equal(round.state.status,"done");
  }
}
assert.deepEqual(readSave().mastery,before.mastery);
assert.equal(readSave().log.at(-1)?.s,noCarrySkill.id);
console.log("90 Runden mit 900 Aufgaben, Wiederholung, Lernbericht und feste Stufen geprüft.");
