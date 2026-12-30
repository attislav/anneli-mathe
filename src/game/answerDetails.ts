import type { Task } from "./types";
import type { AnswerLog } from "./state";

export type AnswerDetails = {
  id: string;
  source: "Lernpfad" | "Übungskiste" | "Üben" | "Kopfrechnen" | "Abenteuer";
  question: string;
  expected: string;
  given?: string;
  title?: string;
  retries?: { given?: string; ok: 0|1; ms: number }[];
};

export function taskDetails(task: Task, source: AnswerDetails["source"], given?: string): AnswerDetails {
  let question = task.question;
  let expected = task.solution;
  if ("term" in task && task.term) question = task.term;
  if ("answer" in task && (typeof task.answer==="number" || typeof task.answer==="string")) expected=String(task.answer);
  switch(task.format) {
    case "two-step":
    case "story-math": expected=task.solution; break;
    case "compare": question = task.left+" ? "+task.right; break;
    case "wall": question = task.rows.map(row=>row.map(n=>n??"?").join("  ")).join(" / "); break;
    case "tens-ones":
    case "number-line":
    case "ruler": expected = String(task.target); break;
    case "clock-set": expected = task.hour+":"+String(task.minute).padStart(2,"0"); break;
    case "money-build": expected = task.target+" ct"; break;
    case "pattern": expected = "Bild "+(task.answer+1); break;
  }
  return {id:task.id,source,question,expected,...(given===undefined?{}:{given})};
}

// Die Auswertung zählt weiterhin nur den ersten Versuch einer Aufgabe.
export function addRetry(log: AnswerLog[], id: string, correct: boolean, ms: number, given?: string) {
  const index = log.findLastIndex(row=>row.detail?.id===id);
  if(index<0) return log;
  const entry=log[index], detail=entry.detail!;
  const retries=[...(detail.retries??[]), {...(given===undefined?{}:{given}),ok:correct?1 as const:0 as const,ms:Math.max(entry.ms,ms)}];
  const next=log.slice();
  next[index]={...entry,detail:{...detail,retries}};
  return next;
}
