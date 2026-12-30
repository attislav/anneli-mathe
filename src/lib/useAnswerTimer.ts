"use client";

import { useEffect, useRef } from "react";
import { activeProfileId, logAnswer, update } from "@/game/state";
import { addRetry } from "@/game/answerDetails";

type Question = {id:string; prompt:string; correctAnswer:number; level:"easy"|"normal"|"hard"};

export function useAnswerTimer(owner:string, task:Question|null|undefined, source:"Kopfrechnen"|"Abenteuer", key:string, title:string) {
  const start=useRef(0);
  useEffect(()=>{start.current=Date.now();},[task]);
  return (given:string,retry:boolean)=>{
    if(!task || activeProfileId()!==owner) return;
    const now=Date.now();
    const ms=Math.min(600000,Math.max(0,now-start.current));
    const correct=Number(given)===task.correctAnswer;
    if(retry) {
      update(save=>({...save,log:addRetry(save.log,task.id,correct,ms,given)}));
      return;
    }
    logAnswer({t:Math.round(now/1000),ms,s:source+"/"+key,l:{easy:1,normal:3,hard:5}[task.level],ok:correct?1:0,
      detail:{id:task.id,source,title,question:task.prompt,expected:String(task.correctAnswer),given}});
  };
}
