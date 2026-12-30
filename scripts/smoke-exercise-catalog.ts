import assert from "node:assert/strict";
import { exerciseCatalog } from "../src/game/exerciseCatalog";
import { LAB_TOPIC_IDS } from "../src/game/schoolSelection";
import { TRAINING_MODULES } from "../src/data/training/modules";
import { PathSkillRound, pathTopics } from "../src/game/pathPractice";
import { activeProfileId, createProfile, readSave } from "../src/game/state";
import { topicHref } from "../src/game/topicLink";

const storage=new Map<string,string>();
const store={getItem:(key:string)=>storage.get(key)??null,setItem:(key:string,v:string)=>storage.set(key,v)};
Object.defineProperty(globalThis,"window",{value:{localStorage:store,sessionStorage:store}});
createProfile({name:"Ada",pet:"funkel",petName:"Pip"},[],{},2);
const owner=activeProfileId();
const all=exerciseCatalog().flatMap(group=>group.entries);
const skills=new Set([...pathTopics(2),...pathTopics(3)].flatMap(g=>g.topics.map(t=>t.id)));
assert.equal(all.length,skills.size+TRAINING_MODULES.length);
for(const entry of all){
  if(entry.href.startsWith("/training/"))continue;
  const params=new URL(entry.href,"https://app.test").searchParams;
  const id=params.get("k")!;
  assert.ok(skills.delete(id));
  const round=PathSkillRound.start(owner,id,1,"auto",params.get("klasse")==="3"?3:2);
  assert.equal(round?.state.task.skillId,id);
  round?.close();
}
assert.equal(skills.size,0);
assert.equal(readSave().grade,2);
assert.deepEqual(new Set(all.flatMap(e=>e.variants.map(v=>v.href))),new Set(LAB_TOPIC_IDS.map(topicHref)));
assert.deepEqual(exerciseCatalog("","Kopfrechnen")[0].entries.map(e=>e.href),TRAINING_MODULES.map(m=>"/training/"+m.id+"/"));
for(const grade of [2,3] as const)assert.equal(exerciseCatalog("",grade===2?"Klasse 2":"Klasse 3").flatMap(g=>g.entries).length,pathTopics(grade).flatMap(g=>g.topics).length);
assert.ok(exerciseCatalog("ohne zehneruebergang")[0].entries[0].href.includes("ohneUebergang"));
assert.equal(exerciseCatalog("nichtvorhanden").length,0);
console.log(all.length,"Themen und Module sowie",LAB_TOPIC_IDS.length,"Varianten geprüft.");
