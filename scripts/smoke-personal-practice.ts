import assert from "node:assert/strict";
import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {PersonalRound,personalPlan,personalTask} from "../src/game/personalPractice";
import {normalizeRatings,ratingSkillIds} from "../src/game/parentRatings";
import {activeProfileId,createProfile,emptyState,importAsNewProfile,readSave,replaceSave,setParentRating,switchProfile,update,type AnswerLog} from "../src/game/state";
import {exportCode,parseCode} from "../src/game/transfer";
import {ParentRatingsEditor} from "../src/screens/ParentRatings";
import {PersonalHome} from "../src/screens/PersonalHome";
import {PathScreen} from "../src/screens/PathScreen";
import {LabActivity} from "../src/screens/LabScreen";

async function test(){
  const data=new Map<string,string>();
  const storage={getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>data.set(k,v)};
  Object.defineProperty(globalThis,"window",{value:{localStorage:storage,sessionStorage:storage}});
  createProfile({name:"Ada",pet:"funkel",petName:"Pip"});
  const owner=activeProfileId(),initial=structuredClone(readSave());
  const old={...initial};delete (old as Partial<typeof initial>).parentRatings;
  replaceSave(old);assert.deepEqual(readSave().parentRatings,{});
  assert.deepEqual(normalizeRatings({plus20:"familiar",einkaufen:1,bad:"practice"}),{plus20:"familiar"});
  assert.deepEqual(normalizeRatings(["practice"]),{});
  const menu=()=>ParentRatingsEditor({owner,save:readSave()});
  const html=renderToStaticMarkup(menu());assert.ok(html.includes("Weiß ich noch nicht")&&html.includes("Ada"));
  function select(skill:typeof ratingSkillIds[number],value:string){
    const labels=menu().props.children[2];
    const select=labels[ratingSkillIds.indexOf(skill)].props.children[1];
    select.props.onChange({target:{value}});
  }
  select("plus20","practice");select("lineal","familiar");
  assert.deepEqual({...readSave(),parentRatings:{}},initial);
  select("plus20","unknown");assert.equal(readSave().parentRatings.plus20,undefined);
  select("plus20","practice");
  const plan=personalPlan(readSave());
  assert.equal(plan[0].skill,"lineal");assert.equal(plan[1].skill,"plus20");assert.equal(new Set(plan.map(x=>x.skill)).size,3);
  assert.ok(plan.slice(0,2).every(step=>step.reason.includes("Familie")));
  const now=Date.now(),record=(s:string,ok:0|1,extra:Partial<AnswerLog>={}):AnswerLog=>({s,ok,t:Math.floor(now/1000),ms:2400,l:2,...extra});
  const practice=[record("uhrLesen",0),record("uhrLesen",0),record("uhrLesen",1)];
  for(const results of [[0],[1,1,1],[0,0,1,1,1,1]]){
    const log=results.map(ok=>record("uhrLesen",ok as 0|1));
    const [warm,practice]=personalPlan({...emptyState(),log},now);
    assert.equal(warm.skill,"uhrLesen");assert.notEqual(practice.skill,"uhrLesen");
    if(results.length>=3)assert.ok(warm.reason.includes("oft gleich richtig"));
  }
  const choices=personalPlan({...emptyState(),parentRatings:{plus20:"practice",uhrLesen:"practice",lineal:"familiar"},
    log:[...practice,...[1,1,1].map(()=>record("einkaufen",1))]},now);
  assert.equal(choices[0].skill,"lineal");assert.equal(choices[1].skill,"uhrLesen");
  const evidence=personalPlan({...emptyState(),log:[...practice,...Array.from({length:4},()=>record("einkaufen",1))]},now);
  assert.equal(evidence[0].skill,"einkaufen");assert.equal(evidence[1].skill,"uhrLesen");
  for(const log of [[practice[0]],practice.map(row=>({...row,p:1 as const})),practice.map(row=>({...row,t:0}))]){
    const fallback=personalPlan({...emptyState(),log},now);
    assert.ok(!fallback.some(step=>step.reason.includes("mehrmals")));
  }
  const standard=emptyState();
  const originalRandom=Math.random;
  let seed=1729;
  try{
    Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    const formats={plus20:new Set<string>(),lineal:new Set<string>(),zehnerEiner:new Set<string>()};
    for(const skill of ["plus20","lineal","zehnerEiner"] as const)for(const value of [-2,1,2,3,4,5,8]){
      for(let i=0;i<30;i++){
        const task=personalTask(skill,{...standard,mastery:{[skill]:value}});
        assert.equal(task.level,Math.max(1,Math.min(5,value)));
        formats[skill].add(task.format);
        if(skill==="plus20"){
          const numbers=task.format==="wall"?[task.answer,...task.rows.flat().filter((n):n is number=>n!==null)]:
            task.format==="choice"?[Number(task.answer),...task.options.map(Number)]:task.format==="input"?[task.answer]:[];
          assert.ok(numbers.length&&numbers.every(n=>n>=0&&n<=20));
        }else if(skill==="lineal"){
          if(task.format==="ruler")assert.ok(task.target<=(task.max??15));
          else assert.ok((task.format==="choice"||task.format==="input")&&task.visual?.kind==="ruler");
        }
      }
    }
    assert.deepEqual(formats.plus20,new Set(["choice","input","wall"]));
    assert.deepEqual(formats.lineal,new Set(["ruler","choice","input"]));
    assert.deepEqual(formats.zehnerEiner,new Set(["choice","input","tens-ones","digit-swap"]));
    for(const level of [4,5]){
      let calls=0;Math.random=()=>calls++===0?0:0.999;
      const wall=personalTask("plus20",{...standard,mastery:{plus20:level}});
      assert.ok(wall.format==="wall"&&wall.answer===20);
    }
  }finally{Math.random=originalRandom;}
  update(s=>({...s,mastery:{...s.mastery,plus20:3}}));
  const before=structuredClone(readSave());
  const displays:(()=>void)[]=[];
  let page=0;
  function Visit(){
    const view=PersonalHome({owner,save:readSave()});
    switch(page++){
      case 0:assert.equal(view.type,PathScreen);view.props.onPersonal();break;
      case 1:{
        assert.equal(view.type,LabActivity);const round:PersonalRound=view.props.round;
        assert.deepEqual(readSave(),before);
        const id=round.state.task.id;round.answer(id,false);round.advance(id);round.answer(id,true);round.answer(id,true);round.advance(id);
        assert.equal(round.state.task.skillId,"plus20");assert.equal(round.state.task.level,3);
        for(let n=1;n<3;n++){const id=round.state.task.id;round.answer(id,true);round.advance(id);}
        assert.equal(round.state.status,"done");
        displays.push(()=>assert.ok(renderToStaticMarkup(view).includes("3 Aufgaben")));
        view.props.onReplay();break;
      }
      case 2:assert.equal(view.props.round.state.number,1);view.props.onBack();break;
      case 3:assert.equal(view.type,PathScreen);return createElement("span",null,"Lernpfad");
      default:throw Error("Unerwarteter Rückweg");
    }
    return null;
  }
  assert.ok(renderToStaticMarkup(createElement(Visit)).includes("Lernpfad"));displays.forEach(check=>check());
  const after=structuredClone(readSave());
  assert.equal(after.log.length-before.log.length,3);
  assert.deepEqual(after.log.slice(-3).map(row=>row.ok),[0,1,1]);
  assert.deepEqual({...after,log:before.log,mastery:before.mastery},before);
  const stale=PersonalRound.start(owner)!;
  const transferred=await parseCode(await exportCode());assert.deepEqual(transferred?.parentRatings,after.parentRatings);
  importAsNewProfile({...transferred,profile:{name:"Ben",pet:"funkel",petName:"Leo"}});
  const sibling=activeProfileId();assert.notEqual(owner,sibling);assert.deepEqual(readSave().parentRatings,after.parentRatings);
  setParentRating(sibling,"plus20","unknown");
  const siblingSave=structuredClone(readSave());
  assert.equal(PersonalRound.start(owner),null);
  setParentRating(owner,"lineal","practice");stale.answer(stale.state.task.id,true);assert.deepEqual(readSave(),siblingSave);
  switchProfile(owner);stale.close();stale.answer(stale.state.task.id,true);assert.deepEqual(readSave(),after);
  console.log("Persönliche Dreier-Runde, Einschätzungen, Auswahlgründe, Erstwertung, Profiltrennung und Spielstand-Code geprüft.");
}
void test().catch(error=>{console.error(error);process.exitCode=1;});

