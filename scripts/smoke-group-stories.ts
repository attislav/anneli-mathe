import assert from "node:assert/strict";
import {createElement,useState,type ReactElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {groupStory,storyKinds} from "../src/game/groupStories";
import {personalPlan,personalTask} from "../src/game/personalPractice";
import {skillReports} from "../src/game/report";
import {createProfile,currentNode,isNodeOpen,logAnswer,readSave,recordLesson,replaceSave} from "../src/game/state";
import type {StoryMathTask,Task} from "../src/game/types";
import {findNode} from "../src/game/worlds";
import {advanceTask,firstAnswer,nextTask,startRun} from "../src/lesson/engine";
import {TaskView,type FormatProps,type Status} from "../src/lesson/formats";

const skill="malOderGeteilt";

function interact(task:StoryMathTask){
  let frame=0;
  const grades:boolean[]=[];
  function Visit(){
    const [status,setStatus]=useState<Status>("ask");
    const props:FormatProps<StoryMathTask>={task,status,onAnswer:(ok,hint)=>{
      if(!ok)assert.equal(hint,grades.length===0?task.hint:task.arithmeticHint);
      grades.push(ok);setStatus(ok?"right":"wrong");
    }};
    const element=TaskView(props);
    assert.ok(element);
    const renderer=element.type as (props:FormatProps<StoryMathTask>)=>ReactElement;
    const view=renderer(props) as ReactElement<{children:ReactElement[]}>;
    if(frame<3){
      const options=view.props.children[1] as unknown as ReactElement<{children:string;onClick:()=>void}>[];
      if(frame===1)setStatus("ask");
      else options.find(option=>(option.props.children===task.calculation)===(frame===2))!.props.onClick();
    } else if(frame<8) {
      const keypad=view.props.children[1] as ReactElement<{onChange:(s:string)=>void;onOk:()=>void}>;
      if(frame===3)keypad.props.onChange(String(task.answer+1));
      if(frame===4||frame===7)keypad.props.onOk();
      if(frame===5)setStatus("ask");
      if(frame===6)keypad.props.onChange(String(task.answer));
    } else return view;
    frame++;return null;
  }
  assert.ok(renderToStaticMarkup(createElement(Visit)).includes(task.solution));
  assert.deepEqual(grades,[false,false,true]);
  assert.ok(renderToStaticMarkup(createElement(TaskView,{task,status:"reveal",onAnswer:()=>{}})).includes(task.solution));
}

function numeric(term:string){
  const [a,op,b]=term.split(" ");
  return op==="·"?Number(a)*Number(b):op===":"?Number(a)/Number(b):Number(a)+Number(b);
}

const storage=new Map<string,string>();
const store={getItem:(k:string)=>storage.get(k)??null,setItem:(k:string,v:string)=>storage.set(k,v)};
Object.defineProperty(globalThis,"window",{value:{localStorage:store,sessionStorage:store}});
createProfile({name:"Ada",pet:"funkel",petName:"Pip"},[],{},3);
const station=findNode("klasse3-mal-oder-geteilt",3)!;
assert.ok(!isNodeOpen(readSave(),station.world,station.index));
const oldNodes=Object.fromEntries(station.world.nodes.slice(0,9).map(n=>[n.id,{stars:[1,0,0] as [number,number,number],fails:0,plays:1}]));
replaceSave({...readSave(),nodes:oldNodes,parentRatings:{[skill]:"practice"}});
assert.equal(currentNode(readSave())?.node.id,station.node.id);
assert.equal(personalPlan(readSave())[1].skill,skill);
assert.equal(personalTask(skill,readSave()).format,"story-math");
for(const kind of storyKinds){
  for(const level of [1,2,3,4,5] as const)for(let i=0;i<30;i++){
    const draft=groupStory(level,kind);
    const numbers=draft.question.match(/\d+/g)!.map(Number);
    const divide=kind==="share"||kind==="bundle";
    const expected=divide?numbers[0]/numbers[1]:numbers[0]*numbers[1];
    assert.equal(draft.answer,expected);assert.ok(Number.isInteger(expected)&&expected>0&&expected<1000);
    assert.deepEqual(draft.options.filter(term=>numeric(term)===expected),[draft.calculation]);
    assert.ok(draft.calculation.includes(divide?":":"·"));
    if(kind==="share")assert.ok(draft.unit.includes("pro "));
    if(kind==="bundle")assert.ok(["Beutel","Schachteln","Umschläge"].includes(draft.unit));
    if(i===0&&level===1)interact({...draft,id:"test",skillId:skill,level});
  }
}
let run=startRun(station.node,0,{});
let task:Task|null=nextTask(run);
const questions:string[]=[];
while(task){
  assert.equal(task.format,"story-math");questions.push(task.question);
  logAnswer({s:task.skillId,t:Math.round(Date.now()/1000),ok:1,ms:3000,l:task.level});
  const next=advanceTask(firstAnswer(run,task,true).run,task,"right");
  run=next.run;task=next.task;
}
for(const start of ["Es gibt","Verteile","Packe","Lea hat"])assert.ok(questions.some(q=>q.startsWith(start)));
recordLesson({node:station.node,world:station.world,tier:0,stars:3,coins:0,xp:5,tasks:run.done,firstTry:run.firstTry,mastery:run.mastery,rewards:[],passed:true});
assert.equal(skillReports(readSave()).find(report=>report.id===skill)?.count,run.done);
assert.equal(currentNode(readSave())?.node.id,"klasse3-anschluss");
console.log("Alle vier Sachmodelle, Zahlen, Einheiten, Lerninteraktion, Altpfad und Lernbericht geprüft.");
