import assert from "node:assert/strict";
import {createElement,isValidElement,type ReactNode} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {ParentExample} from "../src/screens/ParentSamples";
import {TaskView,type FormatProps} from "../src/lesson/formats";
import type {Task} from "../src/game/types";
import { personalPlan, personalTask, ratingTitle } from "../src/game/personalPractice";
import { normalizeRatings, rateableForGrade } from "../src/game/parentRatings";
import { activeProfileId, addProfile, createProfile, emptyState, importAsNewProfile, readSave, setGrade, setParentRating, switchProfile } from "../src/game/state";
import { exportCode, parseCode } from "../src/game/transfer";

async function test(){
const records = new Map<string,string>();
const store={getItem:(k:string)=>records.get(k)??null,setItem:(k:string,v:string)=>records.set(k,v)};
Object.defineProperty(globalThis,"window",{value:{localStorage:store,sessionStorage:store}});
createProfile({name:"Ada",pet:"funkel",petName:"Pip"});
const owner=activeProfileId(),skill="muenzenWechseln";
assert.ok(rateableForGrade(2,skill));
assert.ok(!rateableForGrade(3,skill));
assert.ok(!rateableForGrade(2,"constructor"));
assert.deepEqual(normalizeRatings(JSON.parse('{"muenzenWechseln":"practice","__proto__":"familiar","bad":"familiar"}')),{[skill]:"practice"});
const initial=structuredClone(readSave());
const sample:Task={id:"parent-example",format:"choice",skillId:"plus20",level:1,question:"Wie viel ist 2 + 3?",answer:"5",options:["4","5"],hint:"Zähle weiter.",solution:"2 + 3 = 5."};
let visits=0;
function ExampleCheck(){
  const view=ParentExample({task:sample});
  const child=view.props.children.find((n:ReactNode)=>isValidElement(n)&&n.type===TaskView);
  const props=child.props as FormatProps<Task>;
  assert.equal(props.allowStrategySave,false);
  if(visits++===0)props.onAnswer(false,"Vier ist zu wenig.");
  return view;
}
assert.match(renderToStaticMarkup(createElement(ExampleCheck)),/Vier ist zu wenig/);
assert.deepEqual(readSave(),initial);
setParentRating(owner,skill,"practice",2);
assert.deepEqual({...readSave(),parentRatings:{}},initial);
assert.equal(personalPlan(readSave())[1].skill,skill);
assert.match(ratingTitle(skill),/Münzen/);
assert.equal(personalTask(skill,readSave()).skillId,skill);
setParentRating(owner,skill,"familiar",2);
assert.equal(personalPlan(readSave())[0].skill,skill);
setGrade(owner,3);
setParentRating(owner,skill,"unknown",2);
assert.equal(readSave().parentRatings[skill],"familiar");
assert.ok(personalPlan(readSave()).every(step=>step.skill!==skill));
setGrade(owner,2);
const exported=await parseCode(await exportCode());
assert.ok(exported);
addProfile();createProfile({name:"Ben",pet:"drachi",petName:"Bob"});
setParentRating(owner,skill,"practice",2);
assert.deepEqual(readSave().parentRatings,{});
importAsNewProfile(exported);
assert.equal(readSave().parentRatings[skill],"familiar");
switchProfile(owner);setParentRating(owner,skill,"unknown",2);
assert.deepEqual(readSave().parentRatings,{});
const now=Date.now(),time=Math.floor(now/1000);
const rows=[0,1,0].map(ok=>({s:skill,l:1,ok:ok as 0|1,t:time,ms:1900}));
const plan=personalPlan({...emptyState(),log:rows},now);
assert.equal(plan[1].skill,skill);
assert.match(plan[1].reason,/mehrmals/);
for(const invalid of [rows.map(row=>({...row,p:1 as const})), rows.map(row=>({...row,t:time-43*86400})), rows.map(row=>({...row,t:time+86400}))]){
  assert.ok(personalPlan({...emptyState(),log:invalid},now).every(step=>step.skill!==skill));
}
console.log("Freie Eltern-Einschätzung: zusätzliche Themen, Lernverlauf, Klassen, Geschwister, Zurücknehmen und Spielstand-Code geprüft.");
}
void test().catch(error=>{console.error(error);process.exitCode=1;});
