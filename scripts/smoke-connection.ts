import assert from "node:assert/strict";
import {createElement,isValidElement,useState,type ReactNode} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {connection, firstPlanIssue, changedPlanIssue, possibleBuses,waitingMinutes} from "../src/game/connection";
import {makeLabTask} from "../src/game/lab";
import {findNode} from "../src/game/worlds";
import {Connection} from "../src/lesson/Connection";
import type {ConnectionTask} from "../src/game/types";

const task:ConnectionTask={...connection(3),id:"test",skillId:"anschlussPlanen",level:3,walk:5,delay:5,deadline:620,
  trains:[{leave:565,arrive:590},{leave:575,arrive:600}],
  buses:[{leave:595,arrive:605},{leave:600,arrive:610},{leave:610,arrive:620}]};
assert.deepEqual(possibleBuses(task,0),[0,1,2]);
assert.deepEqual(possibleBuses(task,0,5),[1,2]);
assert.deepEqual(possibleBuses(task,1,5),[2]);
assert.equal(firstPlanIssue(task,{train:0,bus:0},"0"),null);
assert.ok(firstPlanIssue(task,{train:1,bus:0},"0"));
assert.ok(firstPlanIssue({...task,deadline:619},{train:1,bus:2},"5"));
assert.ok(firstPlanIssue(task,{train:0,bus:2},"20"));
for(const next of [1,2])assert.equal(changedPlanIssue(task,{train:0,bus:0},false,next),null);
assert.ok(changedPlanIssue(task,{train:0,bus:0},true,1));
assert.equal(changedPlanIssue({...task,delay:20},{train:1,bus:2},false,-1),null);

type Control={children?:ReactNode;name?:string;"aria-label"?:string;onClick?:()=>void;
  onSelect?:(n:number)=>void;onChange?:(e:{target:{value:string}})=>void};
function controls(node:ReactNode):Control[]{
  if(Array.isArray(node))return node.flatMap(controls);
  if(!isValidElement<Control>(node))return [];
  return [node.props,...controls(node.props.children)];
}
function interact(reveal=false){
  let frame=0;const grades:boolean[]=[];
  function Visit(){
    const [status,setStatus]=useState<"ask"|"wrong"|"right"|"reveal">("ask");
    const view=Connection({task,status,onAnswer:(ok,hint)=>{
      if(!ok)assert.ok(hint?.includes("Fußweg"));
      grades.push(ok);setStatus(ok?"right":grades.length===2?"reveal":"wrong");
    }});
    const ui=controls(view);
    const select=(name:string,index:number)=>ui.find(p=>p.name===name)!.onSelect!(index);
    const tap=(text:string)=>ui.find(p=>p.children===text)!.onClick!();
    switch(frame++){
      case 0:select("Zug",reveal?1:0);break;
      case 1:select("Bus",reveal?2:1);break;
      case 2:ui.find(p=>p.onChange)!.onChange!({target:{value:"5"}});break;
      case 3:tap("Ersten Plan prüfen");break;
      case 4:tap("Nein");break;
      case 5:select("Bus",2);break;
      case 6:tap("Anschluss prüfen");break;
      case 7:setStatus("ask");break;
      case 8:if(reveal) {select("Bus",1);} else tap("Ja");break;
      case 9:tap("Anschluss prüfen");break;
      default:return view;
    }
    return null;
  }
  const html=renderToStaticMarkup(createElement(Visit));
  assert.deepEqual(grades,[false,!reveal]);
  assert.ok(html.includes(reveal?"Zug 2, dann Bus 3":"Zug 1, dann Bus 2")&&html.includes("Mit Bus 3 kommst du um 10:20 Uhr"));
}
interact();
interact(true);
const outcomes=new Set<string>();
for(const level of [1,2,3,4,5] as const)for(let i=0;i<100;i++){
  const plan=connection(level);
  let routes=0;
  plan.trains.forEach((train,t)=>plan.buses.forEach((bus,b)=>{
    const wait=bus.leave-train.arrive-plan.walk;
    const valid=wait>=0&&bus.arrive<=plan.deadline;
    assert.equal(firstPlanIssue(plan,{train:t,bus:b},String(wait))===null,valid);
    if(!valid)return;
    routes++;
    assert.equal(waitingMinutes(plan,{train:t,bus:b}),wait);
    const actual=plan.buses.flatMap((bus,i)=>bus.leave>=train.arrive+plan.walk+plan.delay&&bus.arrive<=plan.deadline?[i]:[]);
    outcomes.add(!actual.length?"none":actual.includes(b)?"keep":"replace");
    for(let pick=-1;pick<plan.buses.length;pick++){
      assert.equal(changedPlanIssue(plan,{train:t,bus:b},actual.includes(b),pick)===null,
        actual.length>0?actual.includes(pick):pick===-1);
    }
  }));
  assert.ok(routes>=2);
}
assert.deepEqual(outcomes,new Set(["keep","replace","none"]));
assert.equal(findNode("klasse3-anschluss",3)?.node.skills[0],task.skillId);
assert.equal(makeLabTask("connection").format,"connection");
console.log("Anschlussfahrten: eigener Plan, alternative Busse, Fußweg, Wartezeit, Verspätung und Frist geprüft.");
