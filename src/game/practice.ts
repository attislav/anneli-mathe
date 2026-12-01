// Übungskiste: Was beim ersten Versuch schiefging, kommt wieder —
// nach 1 Tag, dann 3, dann 7 Tagen (Leitner-Kästchen). Richtig in der
// Kiste → ein Fach weiter; nach dem dritten Fach ist die Aufgabe „gelernt"
// und fliegt raus. Falsch → zurück ins erste Fach.

import { getSkill } from "./skills";
import { todayKey, update, type PracticeItem, type SaveState, type TaskDraftWithSkill } from "./state";
import type { Task } from "./types";
import { getWorld, type PathNode, type World } from "./worlds";

export const PRACTICE_ID = "uebungskiste";
const INTERVALS = [1, 3, 7];
const MAX_ITEMS = 60;
const PER_SESSION = 8;

function inDays(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return todayKey(d);
}

/** Aufgabe ohne Laufzeit-ID — so lässt sie sich speichern und wiedererkennen. */
function strip(task: Task): TaskDraftWithSkill {
  const { id, ...rest } = task;
  void id;
  return rest as TaskDraftWithSkill;
}

export function taskContentKey(t: TaskDraftWithSkill) {
  if (t.format === "write-question") return JSON.stringify([t.skillId, t.format, t.scene, t.groups]);
  if (t.format === "split-array") return JSON.stringify([t.skillId, t.format, t.rows, t.cols, t.axis]);
  if (t.format === "estimate-rope") return JSON.stringify([t.skillId, t.format, t.length, t.unit]);
  if (t.format === "table-view") return JSON.stringify([t.skillId, t.format, t.items, t.side, t.reverse]);
  if(t.format==="wall-lab")return JSON.stringify([t.format,t.base,t.transfer,t.cards,t.target]);
  if (t.format === "sum-packet") return JSON.stringify([t.skillId, t.format, t.before, t.changes, t.exact]);
  if (t.format === "tile-floor") return JSON.stringify([t.skillId, t.format, t.width, t.height, t.example]);
  if (t.format === "class-survey") return JSON.stringify([t.skillId, t.format, t.categories, t.votes, t.target, t.compare]);
  if(t.format==="kilometre-walk")return JSON.stringify([t.format,t.startPost,t.middlePost,t.oldLast,t.detourLeg,t.detourFirst,t.measured]);
  if(t.format==="shape-family")return JSON.stringify([t.format,t.figures]);
  if(t.format==="group-rates")return JSON.stringify([t.format,t.rates,t.initial,t.changed]);
  if(t.format==="tare-scale")return JSON.stringify([t.format,t.bowls,t.portion,t.difference,t.ingredient]);
  if(t.format==="stopwatch")return JSON.stringify([t.format,t.runs,t.changed,t.correctedFinish]);
  if(t.format==="weather-diary")return JSON.stringify([t.format,t.days,t.thursdayNoon,t.thursdayChange]);
  if(t.format==="rounded-report")return JSON.stringify([t.format,t.unit,t.counts,t.reported]);
  if(t.format==="solid-stamps")return JSON.stringify([t.format,t.target,[...t.tray].sort()]);
  if(t.format==="cross-table")return JSON.stringify([t.format,t.values,t.holes,t.askRow,t.askCols]);
  if(t.format==="number-words")return JSON.stringify([t.format,t.read,t.build]);
  if(t.format==="bag-chances")return JSON.stringify([t.format,t.bags,t.changedBag,t.delta]);
  if(t.format==="rod-measure")return JSON.stringify([t.format,t.object,t.start,t.length,t.short,t.long,t.repairUnit,t.error,t.shift]);
  if(t.format==="glue-strips")return JSON.stringify([t.format,t.lengths,t.extension,t.nextGlue]);
  if(t.format==="scale-map")return JSON.stringify([t.format,t.oldUnit,t.newUnit,t.oldGate,t.newGate,t.oldTree,t.oldPond,t.benchDistance]);
  if(t.format==="twice-more")return JSON.stringify([t.format,t.base,t.red,t.blue]);
  if(t.format==="rest-packing")return JSON.stringify([t.format,t.size,t.total,t.nextTotal,t.slipFull,t.slipRest]);
  if(t.format==="number-middle")return JSON.stringify([t.format,t.left,t.right,t.nextLeft,t.nextRight,t.knownLeft]);
  if(t.format==="share-bread")return JSON.stringify([t.format,t.loaves,t.guests,t.newGuests,t.stored]);
  if(t.format==="near-doubles")return JSON.stringify([t.format,t.first,t.next]);
  if(t.format==="shadow-build")return JSON.stringify([t.format,t.limit,t.sides,t.views]);
  if(t.format==="queue-line")return JSON.stringify([t.format,t.line,t.place,t.frontAtBottom,t.pivot,t.side,t.leaving]);
  if(t.format==="sum-gap")return JSON.stringify([t.format,t.total,t.gap,t.larger,t.giver,t.gift]);
  if(t.format==="count-trail")return JSON.stringify([t.format,t.first,t.second,t.trail,t.bundle]);
  if(t.format==="robot-pace")return JSON.stringify([t.format,t.fast,t.slow,t.headStart,t.newStart,t.signals]);
  if(t.format==="reverse-chain")return JSON.stringify([t.format,t.machines,t.start,t.newStart]);
  if(t.format==="calibrate-scale")return JSON.stringify([t.format,t.unit,t.start,t.step,t.intervals,t.left,t.right,t.missing,t.pointer]);
  if(t.format==="chart-scales")return JSON.stringify([t.format,t.charts,t.target]);
  if (t.format==="connection") return JSON.stringify([t.format,t.trains,t.buses,t.walk,t.deadline,t.delay]);
  if (t.format === "bus-table") return JSON.stringify([t.skillId, t.format, t.stops, t.trips, t.from, t.to, t.earliest]);
  if (t.format === "hundred-window") return JSON.stringify([t.skillId, t.format, t.start, t.size, t.gaps]);
  if (t.format === "length-strips") return JSON.stringify([t.skillId, t.format, t.target, [...t.lengths].sort((a,b) => a-b)]);
  if (t.format === "cube-model") return JSON.stringify([t.format,t.footprint,t.front]);
  if (t.format === "shop-list") return JSON.stringify([t.format, t.goods, t.stores]);
  if(t.format==="question-cards")return JSON.stringify([t.format,t.numbers,t.secret]);
  if (t.format === "number-detective") return JSON.stringify([t.format, t.numbers, t.clues, t.excluded]);
  if (t.format === "parity-claim") return JSON.stringify([t.format, t.rule, t.evenSum, t.limit]);
  if (t.format === "way-table") return JSON.stringify([t.format, t.first, t.second, t.blocked]);
  if (t.format === "two-ways") return JSON.stringify([t.format, t.a, t.b, t.minus, t.roundFirst]);
  if (t.format === "site-map") return JSON.stringify([t.format, t.cells, t.mode, t.target, t.anchor, t.closed]);
  if (t.format === "juice") return JSON.stringify([t.format, t.target, t.capacity, t.source]);
  if (t.format === "tower") return JSON.stringify([t.format, t.initial, t.changes, t.reserve, t.side]);
  if (t.format === "fact-family") return JSON.stringify([t.format, t.parts]);
  if (t.format === "clarify-story") return JSON.stringify([t.format, t.scene, t.facts]);
  if (t.format === "remainders") return JSON.stringify([t.format,t.scene,t.total,t.size]);
  if (t.format === "balance") return JSON.stringify([t.format,t.base,t.start,t.change]);
  if(t.format==="month-loan")return JSON.stringify([t.format,t.boundary,t.nights,t.closed]);
  if (t.format === "weekly") return JSON.stringify([t.format,t.start,t.weeks,t.weekdays,t.cancel,t.move,t.query,t.anchor,t.activity]);
  if (t.format === "symbol-code") return JSON.stringify([t.format,t.sun,t.moon,t.clue,t.focus,t.repeat,t.explore]);
  if (t.format === "shared-time") return JSON.stringify([t.format, t.start, t.duration, t.plans, t.movedPerson, t.movedStart]);
  if (t.format === "stair-program") return JSON.stringify([t.format,t.target,t.start,t.cols,t.rows]);
  if (t.format === "fair-wheel") return JSON.stringify([t.format,t.initial,t.first,t.second]);
  if (t.format === "library-duty") return JSON.stringify([t.format,t.initial,t.bookings,t.afterMissing]);
  if (t.format === "bound-words") return JSON.stringify([t.format,t.scene,t.rule,t.cards]);
  if (t.format === "covered-counters") return JSON.stringify([t.format,t.bowls,t.needed]);
  if (t.format === "box-order") return JSON.stringify([t.format,t.order,t.observations]);
  if (t.format === "cube-net") return JSON.stringify([t.format, t.pieces, t.floor, t.choices]);
  if (t.format === "roll-cube") return JSON.stringify([t.format,t.practice,t.transfer]);
  if (t.format === "dot-ways") return JSON.stringify([t.format,t.cols,[...t.dots].sort((a,b)=>a-b)]);
  if (t.format === "fraction-bands") return JSON.stringify([t.format,t.parts,t.factor,t.centimeters]);
  if (t.format === "portion-compare") return JSON.stringify([t.format,t.boards]);
  if (t.format === "growing-figure") return JSON.stringify([t.format,t.family,t.start,t.target]);
  if (t.format === "pattern-ribbon") return JSON.stringify([t.format,[...t.palette].sort(),t.min,t.max,t.offset]);
  if (t.format === "coin-exchange") return JSON.stringify([t.format, t.target, t.stock]);
  if (t.format === "receipt") return JSON.stringify([t.format,...[t.items,t.printed].map(rows=>[...rows].sort((a,b)=>a.id-b.id))]);
  if(t.format==="flag-chain")return JSON.stringify([t.format,t.names,t.start,t.focus,t.retained,t.removed]);
  if (t.format === "attribute-sort") return JSON.stringify([t.format,t.shape,t.pattern,t.countBy,t.cards.map(c=>[c.shape,c.pattern].join("/")).sort()]);
  if (t.format === "target-steps") return JSON.stringify([t.format,[...t.cards].sort((a,b)=>a-b),t.target,t.limit]);
  if (t.format === "geo-board") return JSON.stringify([t.format,t.width,t.height,t.side]);
  if (t.format === "strip-story") return JSON.stringify([t.format,t.parts,t.missing,t.names,t.unit]);
  if (t.format === "line-estimate") return JSON.stringify([t.format,t.low,t.high,t.target]);
  if (t.format === "fold-lines") return JSON.stringify([t.format,t.filled,t.lines]);
  if (t.format === "draw-bag") return JSON.stringify([t.format,[...t.bag].sort(),t.first,t.next]);
  if (t.format === "digit-swap") return JSON.stringify([t.format,t.min,t.max,[...t.digits].sort()]);
  if (t.format === "parcel-mass") return JSON.stringify([t.format,t.mass,t.other]);
  if (t.format === "column-math") return JSON.stringify([t.format,t.top,t.bottom,t.minus]);
  if (t.format === "product-steps") return JSON.stringify([t.format,t.twoDigit,t.factor,t.divide]);
  if (t.format === "written-steps") return JSON.stringify([t.format,t.start,t.amount,t.subtract]);
  if (t.format === "paper-punch") return JSON.stringify([t.format,t.side,t.folds,t.targetPunches]);
  if (t.format === "fold-corner") return JSON.stringify([t.format,t.first,t.second]);
  if (t.format === "pencil-orders") return JSON.stringify([t.format,t.packs,t.singles,t.orders,t.optimize]);
  if (t.format === "open-votes") return JSON.stringify([t.format,t.claim,t.first,t.second,t.open]);
  if (t.format === "repack") return JSON.stringify([t.format,t.first,t.transfer]);
  if (t.format === "equal-fence") return JSON.stringify([t.format, t.fence,t.mode,t.mode==="plants"?t.plants:null]);
  if (t.format === "garden-fence") return JSON.stringify([t.format,t.first,t.second]);
  if (t.format === "wheel-orders") return JSON.stringify([t.format,t.wheels]);
  if (t.format === "group-recipe") return JSON.stringify([t.format,t.title,t.children,t.ingredients]);
  if (t.format === "pictogram") return JSON.stringify([t.format,t.title,t.names,t.keyValue,t.first,t.second]);
  if (t.format === "chocolate-share") return JSON.stringify([t.format, t.rows, t.cols, t.children]);
  if (t.format === "morning-plan") return JSON.stringify([t.format, t.start, t.duration, t.step, t.fixed, t.activities, t.target, t.follow]);
  if (t.format === "baskets") return JSON.stringify([t.format,t.budget,t.prices]);
  if (t.format === "machine") return JSON.stringify([t.format,t.inputs,t.change,t.probe,t.reverse]);
  if (t.format === "calendar") return JSON.stringify([t.format,t.year,t.month,t.day,t.nights]);
  if (t.format === "grid-route") return JSON.stringify([t.skillId, t.format, t.size, t.stops, t.findStart]);
  if (t.format === "digit-build") return JSON.stringify([t.skillId, t.format, [...t.digits].sort()]);
  if (t.format === "number-pairs") return JSON.stringify([t.skillId, t.operation, t.target, [...t.cards].sort((a, b) => a - b)]);
  if (t.format === "sequence-rule") return JSON.stringify([t.skillId, t.format, t.numbers, t.missing]);
  if (t.format === "bar-build" && t.initialHeights) return JSON.stringify([t.skillId, t.format, t.rows, t.initialHeights]);
  if (t.format === "ten-jump") return JSON.stringify([t.skillId, t.format, t.start, t.delta]);
  if (t.format === "exchange") return JSON.stringify([t.skillId, t.format, t.start, t.take]);
  if (t.format === "turn-array") return JSON.stringify([t.skillId, t.format, t.rows, t.cols]);
  return JSON.stringify([t.skillId, t.format, t.question, "term" in t ? t.term : "", "answer" in t ? t.answer : ""]);
}

/** Nach dem ERSTEN Versuch einer normalen Lektionsaufgabe. */
export function notePractice(task: Task, correct: boolean): void {
  if (correct) return;
  const draft = strip(task);
  const key = taskContentKey(draft);
  update((s) => {
    if (s.practice.some((p) => p.key === key)) return s;
    const item: PracticeItem = { key, task: draft, box: 0, due: inDays(INTERVALS[0]) };
    return { ...s, practice: [...s.practice, item].slice(-MAX_ITEMS) };
  });
}

/** Nach dem ersten Versuch einer Aufgabe IN der Übungskiste. */
export function reviewPractice(task: Task, correct: boolean): void {
  const key = taskContentKey(strip(task));
  update((s) => {
    const practice = s.practice.flatMap((p): PracticeItem[] => {
      if (p.key !== key) return [p];
      if (!correct) return [{ ...p, box: 0, due: inDays(INTERVALS[0]) }];
      const box = p.box + 1;
      return box >= INTERVALS.length ? [] : [{ ...p, box, due: inDays(INTERVALS[box]) }];
    });
    return { ...s, practice };
  });
}

export function duePractice(s: SaveState): PracticeItem[] {
  const today = todayKey();
  return s.practice.filter((p) => p.due <= today);
}

/** Der Lektions-Knoten für die Übungskiste (oder `null`, wenn nichts fällig ist). */
export function practiceNode(s: SaveState): { node: PathNode; world: World } | null {
  const due = duePractice(s).slice(0, PER_SESSION);
  if (due.length === 0) return null;
  const tasks = due.map((p) => p.task);
  const skills = [...new Set(tasks.map((t) => t.skillId))];
  const world = getWorld(getSkill(skills[0]).world);
  return { node: { id: PRACTICE_ID, kind: "review", title: "Übungskiste", skills, practice: tasks }, world };
}
