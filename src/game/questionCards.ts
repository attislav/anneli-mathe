import { pick, randInt, shuffle } from "./random";
import type { Level, QuestionCardTask } from "./types";

export type CardQuestion = {kind:"even"} | {kind:"greater"|"less"|"ends";value:number};
export type CardStep = {question:CardQuestion;answer:boolean;before:number[];after:number[]};

export function cardQuestionText(q:CardQuestion) {
  switch(q.kind) {
    case "even": return "Ist die Zahl gerade?";
    case "greater": return `Ist die Zahl größer als ${q.value}?`;
    case "less": return `Ist die Zahl kleiner als ${q.value}?`;
    case "ends": return `Endet die Zahl auf ${q.value}?`;
  }
}
export function fitsCardQuestion(n:number,q:CardQuestion) {
  switch(q.kind) {
    case "even":return n%2===0;
    case "greater":return n>q.value;
    case "less":return n<q.value;
    case "ends":return n%10===q.value;
  }
}
export function askCards(before:number[],secret:number,question:CardQuestion):CardStep {
  const answer=fitsCardQuestion(secret,question);
  return {question,answer,before,after:before.filter(n=>fitsCardQuestion(n,question)===answer)};
}
export function finishCardTrail(before:number[],secret:number):CardStep[] {
  const trail:CardStep[]=[];
  while(before.length>1){
    const sorted=[...before].sort((a,b)=>a-b);
    const question:CardQuestion={kind:"greater",value:sorted[Math.ceil(sorted.length/2)-1]};
    const step=askCards(before,secret,question);
    trail.push(step);
    before=step.after;
  }
  return trail;
}
export function questionCards(level:Level):Omit<QuestionCardTask,"id"|"skillId"|"level">{
  const count=3+level;
  const span=level<=2?count+3:count+12;
  const first=randInt(0,(level===1?20:100)-span+1);
  const numbers=shuffle(Array.from({length:span},(_,i)=>first+i)).slice(0,count).sort((a,b)=>a-b);
  const secret=pick(numbers);
  return {format:"question-cards",numbers,secret,
    question:"Welche Zahl steht auf meiner verdeckten Karte?",
    hint:"Stelle eine Frage, bei der zu manchen Karten Ja und zu anderen Nein passt.",
    solution:`Die verdeckte Zahl ist ${secret}. Nach jeder Antwort dürfen nur Karten liegen bleiben, die dazu passen.`};
}
