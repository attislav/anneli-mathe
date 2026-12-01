import assert from "node:assert/strict";
import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {askCards, cardQuestionText, finishCardTrail, fitsCardQuestion, questionCards, type CardQuestion} from "../src/game/questionCards";
import {makeLabTask} from "../src/game/lab";
import {findNode} from "../src/game/worlds";
import {QuestionCards} from "../src/lesson/QuestionCards";
import type {QuestionCardTask} from "../src/game/types";

assert.equal(makeLabTask("questionCards").skillId,"fragenStellen");
assert.ok(findNode("wald-12",2)?.node.skills.includes("fragenStellen"));
for(const level of [1,2,3,4,5] as const)for(let i=0;i<100;i++){
  const t=questionCards(level);
  assert.deepEqual(t.numbers,[...new Set(t.numbers)].sort((a,b)=>a-b));
  assert.equal(t.numbers.length,level+3);
  assert.ok(t.numbers.every(n=>n>=0&&n<=(level===1?20:100)));
  const qs:CardQuestion[]=[{kind:"even"}];
  for(const n of t.numbers)qs.push({kind:"greater",value:n},{kind:"less",value:n},{kind:"ends",value:n%10});
  for(const secret of t.numbers){
    const trail=finishCardTrail(t.numbers,secret);
    assert.deepEqual(trail.at(-1)?.after,[secret]);
    for(const step of trail){assert.ok(step.after.length<step.before.length&&step.after.includes(secret));}
    for(const q of qs){
      const predicate=(n:number)=>q.kind==="even"?n%2===0:q.kind==="ends"?String(n).endsWith(String(q.value)):q.kind==="less"?n<q.value:n>q.value;
      const s=askCards(t.numbers,secret,q);
      assert.equal(s.answer,predicate(secret));
      assert.deepEqual(s.after,t.numbers.filter(n=>predicate(n)===predicate(secret)));
      assert.ok(cardQuestionText(q).endsWith("?"));
    }
  }
}
assert.equal(fitsCardQuestion(10,{kind:"ends",value:0}),true);
const fixture:QuestionCardTask={...questionCards(1),numbers:[3,7,9,13],secret:7,id:"q",skillId:"fragenStellen",level:1};
const html=(status:"ask"|"reveal")=>renderToStaticMarkup(createElement(QuestionCards,{task:fixture,status,onAnswer(){}}));
assert.ok(!html("ask").includes("Auf der verdeckten Karte steht"));
assert.match(html("reveal"),/Auf der verdeckten Karte steht 7/);
console.log("Ja-Nein-Fragen: eigene Trennfragen, alle möglichen Geheimzahlen und Antwortzweige, Grenzen, Auflösung und Pfad geprüft.");
