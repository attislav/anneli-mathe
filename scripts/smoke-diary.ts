import assert from "node:assert/strict";
import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {diaryDays} from "../src/game/learningDiary";
import {LearningDiary} from "../src/screens/LearningDiary";
import {emptyState,todayKey,type AnswerLog} from "../src/game/state";

function row(s:string,date:Date,p?:1):AnswerLog{return {s,t:Math.round(date.getTime()/1000),ms:4200,l:2,ok:1,...(p?{p}:{})};}
const now=new Date(2026,0,3,14,30);
const date=(offset:number,hour:number)=>new Date(2026,0,3+offset,hour);
const save={...emptyState(),log:[row("plus20",date(-7,12)),row("geldZaehlen",date(-6,12)),row("spaltenMinus",date(-1,23)),row("plus20",date(0,0)),
  row("unknown",date(0,10)),row("constructor",date(0,11)),row("plus20",date(0,12),1),row("uhrLesen",date(0,13)),row("plus20",date(0,20))]};
const snapshot=structuredClone(save);
const today=diaryDays(save,"today",now);
assert.equal(today.length,1);assert.equal(today[0].day,todayKey(now));assert.equal(today[0].count,3);
assert.deepEqual(today[0].topics.map(x=>[x.id,x.count]),[["uhrLesen",1],["plus20",2]]);
assert.match(today[0].topics[0].href!,/k=uhrLesen/);
const yesterday=diaryDays(save,"yesterday",now);
assert.equal(yesterday.length,1);assert.equal(yesterday[0].count,1);
assert.ok(yesterday[0].topics[0].href?.includes("t=columnSubtract"));
assert.equal(diaryDays({...save,grade:3},"yesterday",now)[0].topics[0].href,"/labor/thema/?k=spaltenMinus");
assert.deepEqual(diaryDays(save,"week",now).map(d=>d.day),[0,-1,-6].map(delta=>todayKey(date(delta,0))));
assert.deepEqual(save,snapshot);
const empty=renderToStaticMarkup(createElement(LearningDiary,{save:emptyState()}));
assert.match(empty,/noch leer/);assert.match(empty,/Zum Lernpfad/);assert.doesNotMatch(empty,/\/labor\/thema/);
const recent={...emptyState(),log:[row("plus20",new Date())]};
assert.match(renderToStaticMarkup(createElement(LearningDiary,{save:recent})),/\?k=plus20/);
console.log("Lernheft: lokale Tagesgrenzen, Jahreswechsel, sieben Tage, Übungskiste, Themenwiederholung und Klassenwechsel geprüft.");
