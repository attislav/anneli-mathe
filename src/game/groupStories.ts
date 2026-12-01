import {pick,randInt,shuffle} from "./random";
import type {Level,StoryMathTask} from "./types";

export const storyKinds = ["groups","share","bundle","compare"] as const;
export type StoryKind = typeof storyKinds[number];

const scenes = [
  {objects:"Perlen", containers:"Beutel", intoOne:"In jeden Beutel", inOne:"in jedem Beutel", per:"pro Beutel"},
  {objects:"Buntstifte", containers:"Schachteln", intoOne:"In jede Schachtel", inOne:"in jeder Schachtel", per:"pro Schachtel"},
  {objects:"Sticker", containers:"Umschläge", intoOne:"In jeden Umschlag", inOne:"in jedem Umschlag", per:"pro Umschlag"},
] as const;

export function groupStory(level:Level, kind:StoryKind=pick(storyKinds), scene=pick(scenes)):
  Omit<StoryMathTask,"id"|"skillId"|"level"> {
  const groups = randInt(2,Math.min(9,3+level));
  const size = randInt(level<=2?3:11,[6,9,15,19,24][level-1]);
  const total = groups*size;
  const {objects,containers,inOne,intoOne,per}=scene;
  let question:string, hint:string, statement:string;
  let first=groups, second=size, operation="·", answer=total, unit:string=objects;
  switch(kind){
    case "groups":
      question=`Es gibt ${groups} ${containers}. ${intoOne} kommen ${size} ${objects}. Wie viele ${objects} sind es zusammen?`;
      hint=`Du kennst die Anzahl der ${containers} und die Menge ${per}. Gesucht ist die Gesamtmenge.`;
      statement=`Zusammen sind es ${total} ${objects}.`;
      break;
    case "compare":
      question=`Lea hat ${size} ${objects}. Tom hat ${groups}-mal so viele wie Lea. Wie viele ${objects} hat Tom?`;
      hint=`Toms Menge besteht aus ${groups} gleich großen Mengen. Jede ist so groß wie Leas Menge.`;
      statement=`Tom hat ${total} ${objects}.`;
      break;
    case "share":
      first=total;second=groups;operation=":";answer=size;unit=`${objects} ${per}`;
      question=`Verteile ${total} ${objects} gleichmäßig auf ${groups} ${containers}. Wie viele ${objects} sind dann ${inOne}?`;
      hint=`Du kennst die Gesamtmenge und die Anzahl der ${containers}. Gesucht ist die Menge ${per}.`;
      statement=`Es sind ${size} ${objects} ${inOne}.`;
      break;
    case "bundle":
      first=total;second=size;operation=":";answer=groups;unit=containers;
      question=`Packe alle ${total} ${objects} ein. ${intoOne} kommen ${size} ${objects}. Wie viele ${containers} brauchst du?`;
      hint=`Du kennst die Gesamtmenge und die Menge ${per}. Zähle, wie viele solche Gruppen hineinpassen.`;
      statement=`Du brauchst ${groups} ${containers}.`;
      break;
  }
  const calculation=`${first} ${operation} ${second}`;
  const opposite=operation==="·"?":":"·";
  return {format:"story-math",question, hint, calculation,unit,answer,
    arithmeticHint:operation===":"?`Prüfe mit Mal: Dein Ergebnis mal ${second} muss ${first} ergeben. Gesucht sind ${unit}.`
      :`Zähle ${groups} gleich große Mengen mit je ${size} ${objects} zusammen.`,
    options:shuffle([calculation,`${first} ${opposite} ${second}`,`${first} + ${second}`]),
    solution:`${calculation} = ${answer}. ${statement}`};
}
