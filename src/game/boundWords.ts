import { pick, randInt } from "./random";
import type { BoundWordTask, Level } from "./types";

export type QuantityRule = { limit: number; lower: boolean; inclusive: boolean; other?: number };
const settings = [
  {begin:"Bilde eine Wandergruppe mit",end:"Kindern."},
  {begin:"Packe",end:"Perlen in jedes Päckchen."},
  {begin:"Pflanze",end:"Blumenzwiebeln in jedes Beet."},
];

export function boundLabel(rule: QuantityRule) {
  return rule.lower ? (rule.inclusive ? "mindestens" : "mehr als") : (rule.inclusive ? "höchstens" : "weniger als");
}

export function quantityFits(n: number, rule: QuantityRule) {
  const cmp = (n-rule.limit)*(rule.lower?1:-1);
  return (rule.inclusive?cmp>=0:cmp>0) && (rule.other===undefined || (rule.lower?n<=rule.other:n>=rule.other));
}

export function boundSentence(scene: number, rule: QuantityRule) {
  const {begin,end}=settings[scene];
  const other=rule.other===undefined?"":` und ${rule.lower?"höchstens":"mindestens"} ${rule.other}`;
  return `${begin} ${boundLabel(rule)} ${rule.limit}${other} ${end}`;
}

export function boundHint(cards: number[], selected: number[], rule: QuantityRule) {
  const mismatch = cards.find(n=>selected.includes(n)!==quantityFits(n,rule));
  if(mismatch===undefined) return null;
  if(mismatch===rule.limit) return `Lies „${boundLabel(rule)} ${rule.limit}“ noch einmal. Gehört die genannte Zahl selbst dazu?`;
  if(rule.other!==undefined && (rule.lower ? mismatch>rule.other : mismatch<rule.other)) return "Prüfe auch die zweite Grenze im Satz.";
  return `Prüfe die Karte ${mismatch} am Satz. Auf welcher Seite der Grenze liegt diese Zahl?`;
}

export function boundWords(level:Level):Omit<BoundWordTask,"id"|"skillId"|"level"> {
  const low=randInt(2,[6,13,16,30,58][level-1]), high=low+randInt(3,level+3);
  const lower=pick([true,false]);
  const rule={limit:lower?low:high,lower,inclusive:pick([true,false]),...(level>=3?{other:lower?high:low}:{})};
  const cards=[...new Set(level>=3?[low-1,low,low+1,high-1,high,high+1]:
    [rule.limit-2,rule.limit-1,rule.limit,rule.limit+1,rule.limit+2])].sort((a,b)=>a-b);
  const scene=randInt(0,settings.length-1);
  const next={...rule,inclusive:!rule.inclusive};
  const list=(r:QuantityRule)=>cards.filter(n=>quantityFits(n,r)).join(", ");
  return {format:"bound-words",scene,rule,cards,
    question:boundSentence(scene,rule)+" Welche Zahlenkarten passen?",
    hint:"Prüfe die Zahl an der Grenze zuerst. Lies dann jede Karte mit dem Satz.",
    solution:`Zuerst passen ${list(rule)}. Nach der Wortänderung passen ${list(next)}. Nur die Karte ${rule.limit} wechselt.`};
}
