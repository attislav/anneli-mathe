"use client";

import { useState } from "react";
import { SKILLS } from "@/game/skills";
import { LOG_MAX, todayKey, type AnswerLog } from "@/game/state";

const date = new Intl.DateTimeFormat("de-DE",{day:"2-digit",month:"2-digit",year:"2-digit"});
const time = new Intl.DateTimeFormat("de-DE",{hour:"2-digit",minute:"2-digit"});
const topic = (e:AnswerLog) => e.detail?.title ?? SKILLS[e.s]?.title ?? e.s;
const elapsed = (e:AnswerLog) => e.detail?.retries?.at(-1)?.ms ?? e.ms;
const duration = (ms:number) => ms>=600000 ? "≥ 10 Min" : ms<1000 ? "< 1 s" :
  ms<60000 ? (ms/1000).toLocaleString("de-DE",{maximumFractionDigits:1})+" s" :
  Math.floor(ms/60000)+" min "+Math.floor(ms/1000%60)+" s";
const outcome = (e:AnswerLog) => e.ok ? "Richtig" : e.detail?.retries?.some(r=>r.ok) ? "Korrigiert" : "Falsch";
const pageSize=10;

export function AnswerHistory({log}:{log:AnswerLog[]}) {
  const [period,setPeriod]=useState("all");
  const [skill,setSkill]=useState("");
  const [result,setResult]=useState("all");
  const [page,setPage]=useState(0);
  const start=new Date();
  start.setHours(0,0,0,0);
  if(period==="week") start.setDate(start.getDate()-6);
  const topics=[...new Map(log.map(e=>[e.s,topic(e)])).entries()].sort((a,b)=>a[1].localeCompare(b[1],"de"));
  const rows=log.filter(e=>(!skill||e.s===skill) && (period==="all"||e.t*1000>=start.getTime())
    && (result==="all" || (result==="first" ? e.ok : result==="wrong" ? !e.ok : outcome(e)==="Korrigiert"))).reverse();
  const count=rows.length;
  const right=rows.filter(e=>e.ok).length;
  const corrected=rows.filter(e=>outcome(e)==="Korrigiert").length;
  const total=rows.reduce((sum,e)=>sum+elapsed(e),0);
  const last=Math.max(0,Math.ceil(count/pageSize)-1);
  const current=Math.min(last,page);
  const select="mt-1 min-h-11 w-full rounded-xl border border-cloud bg-white px-2 text-sm text-ink";
  return <section className="mt-5 rounded-[22px] bg-white p-3 sm:p-5" aria-labelledby="history-heading">
    <h2 id="history-heading" className="font-display text-2xl font-semibold">Aufgabenprotokoll</h2>
    <p className="text-sm text-ink-soft">Neueste zuerst · bis zu {LOG_MAX.toLocaleString("de-DE")} Aufgaben pro Kind auf diesem Gerät</p>
    <div className="my-4 grid grid-cols-2 gap-2 text-sm text-ink-soft" onChange={()=>setPage(0)}>
      <label>Zeitraum
        <select className={select} value={period} onChange={e=>setPeriod(e.target.value)}>
          <option value="all">Alle Tage</option><option value="today">Heute</option><option value="week">Letzte 7 Tage</option>
        </select>
      </label>
      <label>Ergebnis
        <select className={select} value={result} onChange={e=>setResult(e.target.value)}>
          <option value="all">Alle Ergebnisse</option><option value="first">Gleich richtig</option>
          <option value="wrong">Erst falsch</option><option value="fixed">Später korrigiert</option>
        </select>
      </label>
      <label className="col-span-2">Thema
        <select className={select} value={skill} onChange={e=>setSkill(e.target.value)}>
          <option value="">Alle Themen</option>{topics.map(([id,label])=><option key={id} value={id}>{label}</option>)}
        </select>
      </label>
    </div>
    {!count ? <p role="status">Für diese Auswahl gibt es keine Aufgaben.</p> : <>
      <div role="status" className="mb-3 rounded-2xl bg-grape-light p-3 text-sm">
        <p className="font-extrabold">{right} von {count} gleich richtig ({Math.round(100*right/count)} %){corrected>0 && ` · ${corrected} korrigiert`}</p>
        <p>Ø {duration(total/count)} pro Aufgabe · {Math.floor(total/60000)} min {Math.floor(total/1000%60)} s insgesamt</p>
      </div>
      <table className="w-full table-fixed text-left text-xs sm:text-sm">
        <caption className="sr-only">Aufgaben, Antworten und Bearbeitungszeit</caption>
        <thead className="text-ink-soft"><tr>
          <th className="w-[22%] py-2">Wann</th><th className="w-[37%]">Aufgabe</th><th className="w-[25%]">Antwort</th><th className="text-right">Dauer</th>
        </tr></thead>
        <tbody>{rows.slice(current*pageSize,(current+1)*pageSize).map((entry,i)=>{
          const d=entry.detail;
          const when=new Date(entry.t*1000);
          const attempts=[entry,...(d?.retries??[])];
          return <tr key={entry.t+"-"+i} className="border-t border-cloud align-top">
            <td className="py-3 pr-1 tabular-nums"><time dateTime={todayKey(when)}>{date.format(when)}<br/>{time.format(when)}</time></td>
            <td className="break-words py-3 pr-2">
              <span className="block font-extrabold">{d?.question || topic(entry)}</span>
              {d && <span className="mt-1 block text-ink-soft">{topic(entry)} · {d.source}</span>}
              {d?.expected && <span className="mt-1 block text-ink-soft">Lösung: {d.expected}</span>}
            </td>
            <td className="break-words py-3 pr-1">
              {attempts.map((attempt,n)=>{
                const given=n===0?d?.given:d?.retries?.[n-1].given;
                return <div key={n} className={attempt.ok?"text-emerald-800":"text-rose-800"}>
                  {given!==undefined && <b className="block">{given}</b>}
                  {attempt.ok ? n===0?"Richtig":"Korrigiert" : "Falsch"}
                  {attempts.length>1 && <span className="block pb-1 text-ink-soft">nach {duration(attempt.ms)}</span>}
                </div>;
              })}
            </td>
            <td className="py-3 text-right tabular-nums">{duration(elapsed(entry))}</td>
          </tr>;
        })}</tbody>
      </table>
      {last>0 && <nav aria-label="Seiten im Aufgabenprotokoll" className="flex items-center justify-between border-t border-cloud pt-2 text-sm">
        <button className="min-h-11 px-2 text-grape-dark disabled:text-ink-soft/60" disabled={!current} onClick={()=>setPage(current-1)}>← Neuer</button>
        <span>{current+1} von {last+1}</span>
        <button className="min-h-11 px-2 text-grape-dark disabled:text-ink-soft/60" disabled={current===last} onClick={()=>setPage(current+1)}>Älter →</button>
      </nav>}
      <p className="mt-2 text-xs text-ink-soft">Die Dauer reicht bis zur letzten Antwort, einschließlich weiterer Versuche. Ab 10 Minuten wird die Zeit gedeckelt. Bei älteren Aufgaben und manchen Bildaufgaben fehlen einzelne Details.</p>
    </>}
  </section>;
}
