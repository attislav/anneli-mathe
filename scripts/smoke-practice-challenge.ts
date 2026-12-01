import assert from "node:assert/strict";
import { practiceLevel } from "../src/game/adaptive";
import { LabRound, LAB_TOPICS } from "../src/game/lab";
import { normalizeNotes } from "../src/game/labNotes";
import { LabNoteRound } from "../src/game/labNoteRound";
import { PathSkillRound } from "../src/game/pathPractice";
import { skillReports, weeklyProgress, skillGrowth } from "../src/game/report";
import { activeProfileId, addProfile, createProfile, masteryOf, readSave, setGrade, switchProfile, update } from "../src/game/state";

const values = new Map<string,string>();
const store = {getItem:(key:string)=>values.get(key)??null,setItem:(key:string,value:string)=>values.set(key,value)};
Object.defineProperty(globalThis,"window",{value:{localStorage:store,sessionStorage:store}});
createProfile({name:"Ada",pet:"funkel",petName:"Pip"});
const owner = activeProfileId();
assert.equal(practiceLevel(1,"easier"),1);
assert.equal(practiceLevel(5,"harder"),5);
assert.equal(practiceLevel(2.6,"easier"),2);
for (const topic of ["foldCorner","openVotes","equalFence","pencils","repack","stopwatch"] as const) {
  const skill = LAB_TOPICS[topic].skillId;
  update(s=>({...s,mastery:{...s.mastery,[skill]:3}}));
  for (const challenge of ["easier","harder"] as const) {
    const expected = challenge === "easier" ? 2 : 4;
    const round = new LabRound(topic,owner,5,undefined,challenge);
    for(let i=0;i<5;i++){
      const task = round.state.task;
      assert.equal(task.level,expected);
      const n = readSave().log.length;
      round.answer(task.id,challenge === "easier");
      if (round.state.status === "wrong") { round.advance(task.id); round.answer(task.id,true); }
      assert.equal(readSave().log.length,n+1);
      assert.equal(readSave().log.at(-1)?.l,expected);
      assert.equal(readSave().log.at(-1)?.challenge,challenge);
      round.advance(task.id);
    }
    assert.equal(round.state.status,"done");
    assert.equal(round.replay()?.state.task.level,expected);
    assert.equal(masteryOf(readSave(),skill),3);
  }
  const report=skillReports(readSave()).find(r=>r.id===skill)!;
  assert.equal(report.status,"übt");
  assert.deepEqual(report.lastChoice,{level:4,mode:"harder"});
  assert.equal(report.level,3);
}
assert.ok(weeklyProgress(readSave()).every(w=>w.level===null));
assert.deepEqual(skillGrowth(readSave()),[]);
// A run of especially hard (or easy) attempts must not reverse a previous assessment.
for (const baseline of [0,1] as const) {
  const save = readSave();
  const entry = {s:"freunde10",l:2,ok:baseline,t:Math.round(Date.now()/1000),ms:500};
  const extra = {...entry,l:baseline ? 3 : 1,ok:baseline ? 0 as const : 1 as const,
    challenge:baseline ? "harder" as const : "easier" as const};
  const audit = {...save,log:[...Array(10).fill(entry),...Array(20).fill(extra)]};
  const [report] = skillReports(audit);
  assert.equal(report.ratingAccuracy,baseline);
  assert.equal(report.status,baseline ? "stark" : "hakt");
  assert.equal(report.acc,1-baseline);
  assert.equal(report.level,extra.l);
  assert.equal(weeklyProgress(audit).at(-1)?.level,2);
}
const skill=LAB_TOPICS.pencils.skillId;
const single=new LabRound("pencils",owner,1,undefined,"easier");
single.answer(single.state.task.id,true);
assert.ok(single.remember(single.state.task.id));
const note=normalizeNotes(readSave().labNotes)[0];
assert.equal(note.challenge,"easier");
const revisit=new LabNoteRound(owner,note);
revisit.answer(revisit.state.task.id,true);
assert.equal(readSave().log.at(-1)?.challenge,"easier");
assert.equal(masteryOf(readSave(),skill),3);
assert.equal(single.replay()?.state.task.level,2);
const path=PathSkillRound.start(owner,"freunde10",5,"harder")!;
for(let i=0;i<5;i++){
  const task=path.state.task;
  assert.equal(task.level,3);
  path.answer(task.id,false);path.advance(task.id);path.answer(task.id,true);path.advance(task.id);
}
assert.equal(masteryOf(readSave(),"freunde10"),2);
assert.equal(path.replay()?.challenge,"harder");
const automatic=PathSkillRound.start(owner,"freunde10",1)!;
automatic.answer(automatic.state.task.id,true);
assert.equal(masteryOf(readSave(),"freunde10"),2.2);
assert.equal(readSave().log.at(-1)?.challenge,undefined);
const ordinary=new LabRound("pencils",owner,1);
ordinary.answer(ordinary.state.task.id,true);
assert.equal(masteryOf(readSave(),skill),3.2);
const oldLab=new LabRound("pencils",owner,1,undefined,"easier");
const oldPath=PathSkillRound.start(owner,"freunde10",1,"harder")!;
setGrade(owner,3);
const size=readSave().log.length;
for(const round of [oldLab,oldPath]){
  round.answer(round.state.task.id,true);
  assert.equal(round.replay(),null);
}
assert.equal(readSave().log.length,size);
setGrade(owner,2);
oldLab.close();oldPath.close();assert.equal(oldLab.replay(),null);assert.equal(oldPath.replay(),null);
const other=new LabRound("pencils",owner,1,undefined,"harder");
addProfile();createProfile({name:"Ben",pet:"funkel",petName:"Pip"});
other.answer(other.state.task.id,true);
assert.equal(other.replay(),null);
assert.equal(readSave().log.length,0);
switchProfile(owner);
assert.equal(readSave().log.length,size);
console.log("Übungswahl: tatsächliche Stufen, adaptive und freiwillige Runden, Sondergeneratoren, Wiederholen, Merkzettel, Bericht, Klassen und Geschwister geprüft.");
