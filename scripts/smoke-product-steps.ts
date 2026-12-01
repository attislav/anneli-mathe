import assert from "node:assert/strict";
import {createElement,isValidElement,useState,type ReactNode} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {productMaterial, productSteps, productTransfer} from "../src/game/productSteps";
import {activeProfileId, createProfile, currentNode, isNodeOpen, logAnswer, readSave, recordLesson, replaceSave, setParentRating} from "../src/game/state";
import {PersonalRound} from "../src/game/personalPractice";
import {skillReports} from "../src/game/report";
import type {ProductTask,Task} from "../src/game/types";
import {findNode,GRADE_THREE_WORLD} from "../src/game/worlds";
import {advanceTask,firstAnswer,nextTask,startRun} from "../src/lesson/engine";
import {ProductSteps} from "../src/lesson/ProductSteps";
import {ParentRatingsEditor} from "../src/screens/ParentRatings";
import {PathScreen} from "../src/screens/PathScreen";

type Control = {children?:ReactNode;"aria-label"?:string;disabled?:boolean;onClick?:()=>void;onChange?:(e:{target:{value:string}})=>void};
function controls(node:ReactNode): Control[] {
  if(Array.isArray(node))return node.flatMap(controls);
  if(!isValidElement<Control>(node))return [];
  return [node.props,...controls(node.props.children)];
}

function interact(divide:boolean) {
  const task:ProductTask={...productMaterial({twoDigit:26,factor:3,divide}),id:"test",skillId:divide?"teilquotienten":"teilprodukte",level:2};
  const grades:boolean[]=[];
  const hints:string[]=[];
  let probeForm:ReactNode;
  let turn=0;
  function Visit(){
    const [status,setStatus]=useState<"ask"|"wrong"|"right">("ask");
    const view=ProductSteps({task,status,onAnswer:(ok,hint)=>{
      if(!ok){assert.ok(hint);hints.push(hint);}
      grades.push(ok);setStatus(ok?"right":"wrong");
    }});
    const buttons=controls(view);
    const enter=(index:number,value:string)=>buttons.filter(p=>p.onChange)[index].onChange!({target:{value}});
    const submit=(text:string)=>{
      const button=buttons.find(p=>p.children===text)!;
      assert.equal(button.disabled,false);button.onClick!();
    };
    const choose=(name:string)=>buttons.find(p=>p["aria-label"]===name)!.onClick!();
    switch(turn++){
      case 0:enter(0,divide?"20":"60");break;
      case 1:enter(1,"99");break;
      case 2:submit("Beide Teile prüfen");break;
      case 3:assert.equal(status,"wrong");setStatus("ask");break;
      case 4:enter(1,divide?"6":"18");break;
      case 5:submit("Beide Teile prüfen");break;
      case 6:enter(0,"99");break;
      case 7:choose("Plus");break;
      case 8:
        assert.ok(buttons.find(p=>p.children==="Rechnung prüfen")!.disabled);
        probeForm=view;enter(1,"100");break;
      case 9:submit("Rechnung prüfen");break;
      case 10:setStatus("ask");break;
      case 11:enter(0,divide?"26":"78");break;
      case 12:submit("Rechnung prüfen");break;
      case 13:setStatus("ask");break;
      case 14:choose(divide?"Mal":"Geteilt");break;
      case 15:submit("Rechnung prüfen");break;
      case 16:assert.equal(status,"wrong");setStatus("ask");break;
      case 17:enter(1,divide?"78":"26");break;
      case 18:submit("Rechnung prüfen");break;
      default:return view;
    }
    return null;
  }
  const html=renderToStaticMarkup(createElement(Visit));
  assert.deepEqual(grades,[false,false,false,false,true]);
  assert.ok(hints.at(-1)?.includes("Probe noch einmal"));
  const waiting=renderToStaticMarkup(probeForm);
  assert.ok(waiting.includes('99 + 3 = <input aria-label="Ergebnis der Umkehrprobe"'));
  assert.ok(waiting.includes('value=""')&&!waiting.includes("99 + 3 = "+(divide?"78":"26")));
  const probe=divide?"26 · 3 = 78":"78 : 3 = 26";
  assert.ok(html.includes(probe)&&html.includes("Dein Ergebnis"));
  const reveal=renderToStaticMarkup(createElement(ProductSteps,{task,status:"reveal",onAnswer:()=>{}}));
  assert.ok(reveal.includes(probe)&&reveal.includes("So geht es"));
}

function test(){
  const data=new Map<string,string>();
  const storage={getItem:(key:string)=>data.get(key)??null,setItem:(key:string,value:string)=>data.set(key,value)};
  Object.defineProperty(globalThis,"window",{value:{localStorage:storage,sessionStorage:storage}});
  createProfile({name:"Ada",pet:"funkel",petName:"Pip"},[],{},3);
  const oldIds=["klasse3-zahlen","klasse3-zahlenstrahl","klasse3-ergaenzen","klasse3-plus","klasse3-minus","klasse3-rechnen","klasse3-pruefung"];
  assert.deepEqual(GRADE_THREE_WORLD.nodes.slice(0,7).map(n=>n.id),oldIds);
  const completed=Object.fromEntries(oldIds.map(id=>[id,{stars:[3,0,0] as [number,number,number],plays:1,fails:0}]));
  const allIds=GRADE_THREE_WORLD.nodes.map(n=>n.id);
  const directLink=(ids:string[])=>renderToStaticMarkup(createElement(function Entry(){
    const save={...readSave(),nodes:Object.fromEntries(ids.map(id=>[id,completed[oldIds[0]]]))};
    const screen=PathScreen({save,onPersonal:()=>{}});
    return screen.props.children.find((child:ReactNode)=>isValidElement<{href?:string;children?:ReactNode[]}>(child)
      && child.props.href?.includes("/lektion/") && Array.isArray(child.props.children)
      && child.props.children.some(item=>isValidElement<{children?:string}>(item)
        && (item.props.children==="Mal und geteilt"||item.props.children==="Deine Sternen-Expedition")));
  }));
  for(const [ids,target,label] of [
    [[],"klasse3-mal","Mit Mal starten"],
    [["klasse3-mal"],"klasse3-teilen","Weiter zum Teilen"],
    [allIds.slice(0,9),"klasse3-mal-oder-geteilt","Weiter zu „Mal oder geteilt?“"],
    [allIds.slice(7),"klasse3-zahlen","Weiter mit „Hunderter, Zehner, Einer“"],
    [allIds,"klasse3-mal","Mal wiederholen"],
  ] as [string[],string,string][]){
    const link=directLink(ids);
    assert.ok(link.includes(`?n=${target}&amp;t=0"`)&&link.includes(label),link);
  }
  const mal=findNode("klasse3-mal",3)!,teilen=findNode("klasse3-teilen",3)!;
  assert.ok(isNodeOpen(readSave(),mal.world,mal.index)&&!isNodeOpen(readSave(),teilen.world,teilen.index));
  replaceSave({...readSave(),nodes:completed});
  assert.equal(currentNode(readSave())?.node.id,mal.node.id);
  for(const selection of [mal,teilen]){
    const skill=selection.node.skills[0];
    assert.ok(skill==="teilprodukte"||skill==="teilquotienten");
    const divide=skill==="teilquotienten";
    interact(divide);
    for(const level of [1,2,3,4,5] as const)for(let i=0;i<60;i++){
      const task={...productSteps(level,divide),id:"test",skillId:skill,level};
      assert.ok(task.twoDigit>=11&&task.twoDigit<=99&&task.twoDigit%10>0&&task.factor>=2&&task.factor<=9);
      const transfer=productTransfer(task);
      const [,left,sign,right]=transfer.term.match(/^(\d+) ([:·]) (\d+) = \?$/)!;
      const expected=divide?Number(left)/Number(right):Number(left)*Number(right);
      assert.equal(sign,divide?":":"·");assert.ok(Number.isInteger(expected)&&expected>0&&expected<1000);
      assert.equal(transfer.answer,expected);assert.notEqual(expected,divide?task.twoDigit:task.twoDigit*task.factor);
    }
    const before=readSave().log.length;
    let run=startRun(selection.node,0,{});
    let task:Task|null=nextTask(run);
    const formats=new Set<string>();
    while(task){
      formats.add(task.format);assert.equal(task.skillId,skill);
      logAnswer({s:skill,l:task.level,ok:1,t:Math.round(Date.now()/1000),ms:4000});
      const next=advanceTask(firstAnswer(run,task,true).run,task,"right");
      run=next.run;task=next.task;
    }
    assert.deepEqual(formats,new Set(["product-steps","input"]));
    recordLesson({node:selection.node,world:selection.world,tier:0,stars:3,coins:0,xp:5,tasks:run.done,firstTry:run.firstTry,mastery:run.mastery,rewards:[],passed:true});
    assert.equal(readSave().log.length-before,run.done);
    assert.equal(skillReports(readSave()).find(r=>r.id===skill)?.count,run.done);
    assert.ok(isNodeOpen(readSave(),teilen.world,teilen.index));
    setParentRating(activeProfileId(),skill,"practice");
    const personal=PersonalRound.start(activeProfileId())!;
    assert.equal(personal.plan[1].skill,skill);
    personal.answer(personal.state.task.id,true);personal.advance(personal.state.task.id);
    assert.equal(personal.state.task.format,"product-steps");assert.equal(personal.state.task.skillId,skill);
    personal.close();setParentRating(activeProfileId(),skill,"unknown");
  }
  assert.equal(currentNode(readSave())?.node.id,"klasse3-mal-oder-geteilt");
  for(const id of oldIds)assert.deepEqual(readSave().nodes[id],completed[id]);
  const editor=renderToStaticMarkup(createElement(ParentRatingsEditor,{owner:activeProfileId(),save:readSave()}));
  assert.ok(editor.includes("Zweistellige Zahlen in Teilen malnehmen")&&editor.includes("In Teilen teilen und mit Mal prüfen"));
  console.log("Teilprodukte, Teilquotienten, Umkehrprobe, Korrekturen, Transfer, Altpfad und persönliche Runde geprüft.");
}
test();
