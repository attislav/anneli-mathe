import assert from "node:assert/strict";
import {createElement, isValidElement, useState, type ReactNode} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {gradeThreeSkills} from "../src/game/parentRatings";
import {PersonalRound, personalPlan} from "../src/game/personalPractice";
import {skillReports} from "../src/game/report";
import {activeProfileId, createProfile, currentNode, importAsNewProfile, isNodeOpen, logAnswer, readSave, recordLesson, replaceSave, setGrade, setParentRating, switchProfile, worldGate} from "../src/game/state";
import {exportCode, parseCode} from "../src/game/transfer";
import type {Task, WrittenTask} from "../src/game/types";
import {findNode, getWorld, GRADE_THREE_WORLD, gradeWorlds} from "../src/game/worlds";
import {chunks, subtotal, validStep, writtenSteps, writtenTransfer} from "../src/game/writtenSteps";
import {advanceTask, firstAnswer, nextTask, startRun} from "../src/lesson/engine";
import {WrittenSteps} from "../src/lesson/WrittenSteps";
import {ResultView} from "../src/lesson/ResultView";
import {PathScreen} from "../src/screens/PathScreen";
import {ParentRatingsEditor} from "../src/screens/ParentRatings";

type Props={children?:ReactNode;value?:string;onClick?:()=>void;onChange?:(event:{target:{value:string}})=>void};
function elements(tree:ReactNode):Props[]{
  if(Array.isArray(tree))return tree.flatMap(elements);
  if(!isValidElement<Props>(tree))return [];
  return [tree.props,...elements(tree.props.children)];
}

function exerciseScreen(){
  const task:WrittenTask={...writtenSteps(3,false),start:248,amount:126,id:"own",level:3,skillId:"schriftPlus"};
  const grades:boolean[]=[];
  let turn=0;
  function Visit(){
    const [status,setStatus]=useState<"ask"|"wrong"|"right">("ask");
    const view=WrittenSteps({task,status,onAnswer:(ok,hint)=>{
      if(!ok)assert.ok(hint?.includes("248"));
      grades.push(ok);setStatus(ok?"right":"wrong");
    }});
    const controls=elements(view);
    const select=(part:number)=>controls.find(p=>Array.isArray(p.children)&&p.children.at(-1)===part)!.onClick!();
    const enter=(value:string)=>controls.find(p=>p.onChange)!.onChange!({target:{value}});
    const check=()=>controls.find(p=>p.children==="Schritt prüfen")!.onClick!();
    switch(turn++){
      case 0:select(6);break;
      case 1:enter("374");break;
      case 2:check();break;
      case 3:assert.equal(status,"wrong");setStatus("ask");break;
      case 4:enter("254");break;
      case 5:check();break;
      case 6:select(100);break;
      case 7:enter("354");break;
      case 8:check();break;
      case 9:select(20);break;
      case 10:enter("374");break;
      case 11:check();break;
      default:assert.equal(status,"right");return view;
    }
    return null;
  }
  const html=renderToStaticMarkup(createElement(Visit));
  assert.ok(html.includes("248 + 6 = 254")&&html.includes("254 + 100 = 354")&&html.includes("354 + 20 = 374"));
  assert.deepEqual(grades,[false,true]);
}

async function test(){
  const data=new Map<string,string>();
  const storage={getItem:(key:string)=>data.get(key)??null,setItem:(key:string,value:string)=>data.set(key,value),removeItem:(key:string)=>data.delete(key)};
  Object.defineProperty(globalThis,"window",{value:{localStorage:storage,sessionStorage:storage}});
  Object.defineProperty(globalThis,"Image",{value:class {}});
  const child={name:"Ada",pet:"funkel" as const,petName:"Pip"};
  createProfile(child,[],{},3);
  const owner=activeProfileId();
  assert.deepEqual(gradeWorlds(3),[GRADE_THREE_WORLD]);
  assert.ok(!worldGate(readSave(),getWorld("expedition")).open);
  assert.equal(currentNode(readSave())?.node.id,"klasse3-zahlen");
  const plus=findNode("klasse3-plus",3)!,minus=findNode("klasse3-minus",3)!;
  const failingSave={...readSave(),profile:null,nodes:{[plus.node.id]:{stars:[0,0,0] as [number,number,number],fails:2,plays:2}}};
  const failed=renderToStaticMarkup(createElement(ResultView,{save:failingSave,...plus,tier:0,onReplay:()=>{},
    outcome:{stars:0,coins:0,xp:0,firstTry:0,done:5,rewards:[],levelBefore:1,levelAfter:{level:1,into:0,need:10},bestStreak:0}}));
  assert.ok(failed.includes("klasse3-zahlen&amp;t=0")&&!failed.includes("klasse3-ergaenzen"));
  const finishedSave={...readSave(),nodes:Object.fromEntries(plus.world.nodes.map(node=>[node.id,{stars:[1,0,0] as [number,number,number],fails:0,plays:1}]))};
  const pathMarkup=(save:typeof finishedSave)=>renderToStaticMarkup(createElement(function PathCopy(){
    const view=PathScreen({save,onPersonal:()=>{}});
    return view.props.children.filter((child:ReactNode)=>isValidElement<{href?:string}>(child)
      && (child.type==="p"||child.props.href?.includes("klasse3-")));
  }));
  assert.ok(pathMarkup(finishedSave).includes("Sternen-Expedition abgeschlossen!")&&pathMarkup(finishedSave).includes("Plus bis 1000 wiederholen"));
  assert.ok(!pathMarkup({...finishedSave,nodes:{}}).includes("Sternen-Expedition abgeschlossen!"));
  const directLink=(ids:string[])=>pathMarkup({...finishedSave,nodes:Object.fromEntries(ids.map(id=>[id,finishedSave.nodes[id]]))});
  assert.match(directLink([]),/href="[^"]*klasse3-mal[^"]*"[^>]*><strong>Mal und geteilt in Teilschritten<\/strong> · Mit Mal starten/);
  assert.match(directLink(["klasse3-mal"]),/href="[^"]*klasse3-teilen[^"]*"[^>]*><strong>Mal und geteilt in Teilschritten<\/strong> · Weiter zum Teilen/);
  assert.match(directLink(["klasse3-mal","klasse3-teilen"]),/href="[^"]*klasse3-mal[^"]*"[^>]*><strong>Mal und geteilt in Teilschritten<\/strong> · Mal wiederholen/);
  setParentRating(owner,"plus20","familiar");
  const ratingMenu=()=>ParentRatingsEditor({owner,save:readSave()});
  const box=()=>ratingMenu().props.children[3].props.children[2].find((label:{props:{children:ReactNode[]}})=>label.props.children[1]==="Bis 20 addieren und subtrahieren").props.children[0];
  assert.equal(box().props.checked,false);
  const foundationMarkup=renderToStaticMarkup(ratingMenu()).split("Grundlagen aus Klasse 2 mitüben")[1];
  assert.ok(foundationMarkup.includes('type="checkbox"')&&!foundationMarkup.includes("<option"));
  box().props.onChange({target:{checked:true}});
  assert.equal(personalPlan(readSave())[1].skill,"plus20");
  box().props.onChange({target:{checked:false}});
  assert.ok(!personalPlan(readSave()).some(step=>step.skill==="plus20"));
  setGrade(owner,2);assert.equal(readSave().parentRatings.plus20,"familiar");
  assert.ok(renderToStaticMarkup(ratingMenu()).includes('<option value="familiar" selected="">Ist vertraut'));
  setParentRating(owner,"plus20","unknown");setGrade(owner,3);
  assert.equal(findNode(plus.node.id,2),null);
  assert.ok(isNodeOpen(readSave(),plus.world,plus.index)&&!isNodeOpen(readSave(),minus.world,minus.index));
  assert.ok(personalPlan(readSave()).every(step=>gradeThreeSkills.includes(step.skill)));
  const withBasics=personalPlan({...readSave(),foundationChoices:{},parentRatings:{plus20:"practice"}});
  assert.equal(withBasics[1].skill,"plus20");
  assert.ok(gradeThreeSkills.includes(withBasics[0].skill)&&gradeThreeSkills.includes(withBasics[2].skill));
  for(const node of [plus,minus]){
    let run=startRun(node.node,0,{});
    let task:Task|null=nextTask(run);
    const formats=new Set();
    while(task){
      formats.add(task.format);
      assert.equal(task.skillId,node.node.skills[0]);
      logAnswer({s:task.skillId,t:Math.round(Date.now()/1000),ok:1,ms:3500,l:task.level});
      const step=advanceTask(firstAnswer(run,task,true).run,task,"right");
      run=step.run;task=step.task;
    }
    assert.deepEqual(formats,new Set(["written-steps","input"]));
    recordLesson({node:node.node,world:node.world,tier:0,stars:3,coins:0,xp:5,tasks:run.done,firstTry:run.firstTry,mastery:run.mastery,rewards:[],passed:true});
    assert.equal(skillReports(readSave()).find(report=>report.id===node.node.skills[0])?.count,run.done);
    assert.ok(isNodeOpen(readSave(),minus.world,minus.index));
  }
  for(const level of [1,2,3,4,5] as const)for(const subtract of [false,true])for(let i=0;i<120;i++){
    const task:WrittenTask={...writtenSteps(level,subtract),id:"test",level,skillId:subtract?"schriftMinus":"schriftPlus"};
    const parts=chunks(task.amount);
    assert.equal(parts.length,level<3?2:3);
    const visit=(used:number[])=>{
      for(const part of parts.filter(p=>!used.includes(p))){
        const sum=used.reduce((a,b)=>a+b,part);
        const expected=task.start+(subtract?-sum:sum);
        assert.ok(expected>=0&&expected<=1000);
        assert.ok(validStep(task,used,part,String(expected)));
        assert.ok(!validStep(task,used,part,String(expected+1)));
        visit([...used,part]);
      }
    };
    visit([]);
    const transfer=writtenTransfer(task);
    assert.ok(transfer.answer>=0&&transfer.answer<=1000&&transfer.answer!==subtotal(task,parts));
  }
  exerciseScreen();
  const previous=structuredClone(readSave());
  const round=PersonalRound.start(owner)!;
  setGrade(owner,2);round.answer(round.state.task.id,true);
  assert.deepEqual(readSave(),{...previous,grade:2});
  setGrade(owner,3);
  assert.deepEqual(readSave(),previous);
  const encoded=await parseCode(await exportCode());assert.ok(encoded);
  importAsNewProfile(encoded);assert.equal(readSave().grade,3);assert.deepEqual(readSave().nodes,previous.nodes);
  setGrade(owner,2);assert.equal(readSave().grade,3);
  const old={...encoded};delete old.grade;
  replaceSave(old);assert.equal(readSave().grade,2);
  switchProfile(owner);assert.equal(readSave().grade,3);
  console.log("Klassenwechsel, Profile, Zahlenraum, Zwischenrechnungen, Transfer, Pfad und Lernbericht geprüft.");
}
void test().catch(error=>{console.error(error);process.exitCode=1;});
