"use client";

// Lernbericht für Eltern: Was klappt, wo hakt es, wie viel wird geübt.
// Alle Daten stammen aus diesem Gerät.

import { useState } from "react";
import Link from "next/link";
import { ArrowDownRight, ArrowRight, ArrowUpRight, ChevronLeft } from "lucide-react";
import { randInt } from "@/game/random";
import { dailyActivity, mistakesFor, overview, skillGrowth, skillReports, suggestedLesson, weeklyProgress, type SkillReport } from "@/game/report";
import { AccuracyChart, LevelChart } from "@/ui/ProgressCharts";
import { ReportPracticeChoice } from "./ReportPracticeChoice";
import { AnswerHistory } from "./AnswerHistory";
import { activeProfileId, profileList, readProfileSave, type SaveState } from "@/game/state";
import { WORLDS } from "@/game/worlds";
import { useBackdrop } from "@/ui/chrome";

const pct = (x: number) => `${Math.round(x * 100)} %`;
const dayLabel = (d: string) => {
  const [, m, day] = d.split("-");
  return `${Number(day)}.${Number(m)}.`;
};

function Gate({ onOpen }: { onOpen: () => void }) {
  const [q] = useState(() => ({ a: randInt(6, 9), b: randInt(6, 9) }));
  const [v, setV] = useState("");
  return (
    <div className="mx-auto mt-24 flex max-w-sm flex-col gap-3 rounded-[24px] bg-white p-6 text-center">
      <h1 className="font-display text-2xl font-semibold">Lernbericht – nur für Erwachsene</h1>
      <p className="text-ink-soft">
        Wie viel ist {q.a} × {q.b}?
      </p>
      <input
        inputMode="numeric"
        value={v}
        aria-label="Antwort"
        onChange={(e) => {
          const val = e.target.value.replace(/\D/g, "");
          setV(val);
          if (Number(val) === q.a * q.b) onOpen();
        }}
        className="h-14 rounded-[18px] border-4 border-grape-light text-center font-display text-3xl outline-none focus:border-grape"
      />
    </div>
  );
}

function Trend({ t }: { t: number | null }) {
  if (t === null) return <span className="text-ink-soft/60">–</span>;
  if (t > 0.1) return <ArrowUpRight size={18} className="text-leaf-dark" aria-label="besser geworden" />;
  if (t < -0.1) return <ArrowDownRight size={18} className="text-rose-dark" aria-label="schlechter geworden" />;
  return <ArrowRight size={18} className="text-ink-soft" aria-label="gleich geblieben" />;
}

const barColor = (r: SkillReport) => (r.status === "stark" ? "#2BB673" : r.status === "hakt" ? "#FF9F1C" : "#7B4DFF");

function WeakTopic({ save, report, activeProfile }: { save: SaveState; report: SkillReport; activeProfile: boolean }) {
  const lesson = suggestedLesson(save, report, activeProfile);
  return (
    <li className="rounded-xl bg-white p-2.5 text-sm">
      <div className="font-extrabold">{report.title} · {pct(report.ratingAccuracy ?? report.acc)} gleich richtig{report.lastChoice?" bei der Einstufung":""}</div>
      {mistakesFor(save, report.id).map((m, i) => <div key={i} className="mt-0.5 text-ink-soft">• {m}</div>)}
      {lesson && <div className="mt-2 border-t border-mist pt-2">
        <p>In „{lesson.node.title}“ ({lesson.world}) übt {save.profile?.name ?? "dein Kind"} {lesson.node.skills.length === 1 ? "gezielt dieses Thema" : "dieses Thema zusammen mit weiteren Aufgaben"}.</p>
        {lesson.href && <Link href={lesson.href} aria-label={`Lektion „${lesson.node.title}“ starten`}
          className="mt-1 inline-flex min-h-11 items-center gap-1 font-bold text-grape">
          Lektion starten <ArrowRight size={16} aria-hidden="true"/>
        </Link>}
      </div>}
    </li>
  );
}

export function ReportScreen({ save: own }: { save: SaveState }) {
  useBackdrop("#F4F1FF");
  const [open, setOpen] = useState(false);
  // Mehrere Kinder: Bericht umschalten, ohne das spielende Kind zu wechseln.
  const kids = profileList();
  const [viewId, setViewId] = useState<string | null>(null);
  const other = viewId && kids.some(k => k.id === viewId && !k.active) ? readProfileSave(viewId) : null;
  const save = other ?? own;
  if (!open) return <Gate onOpen={() => setOpen(true)} />;

  const name = save.profile?.name ?? "Dein Kind";
  const reports = skillReports(save);
  const ov = overview(save);
  const days = dailyActivity(save);
  const week = days.slice(-7).reduce((a, d) => a + d.minutes, 0);
  const maxMin = Math.max(5, ...days.map((d) => d.minutes));
  const strong = reports.filter((r) => r.status === "stark");
  const weak = reports.filter((r) => r.status === "hakt").sort((a, b) => (a.ratingAccuracy ?? a.acc) - (b.ratingAccuracy ?? b.acc));
  const weeks = weeklyProgress(save);
  const growth = skillGrowth(save);
  const withData = weeks.filter((w) => w.level !== null);
  const levelChange = withData.length >= 2 ? withData[withData.length - 1].level! - withData[0].level! : null;

  return (
    <main className="mx-auto min-h-dvh max-w-2xl px-4 pb-16 pt-5">
      <div className="flex items-center gap-3">
        <Link href="/ich/" aria-label="Zurück" className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-white">
          <ChevronLeft size={26} />
        </Link>
        <h1 className="font-display text-3xl font-semibold">Lernbericht: {name}</h1>
      </div>
      {kids.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {kids.map((k) => {
            const on = other ? viewId === k.id : k.active;
            return (
              <button key={k.id} onClick={() => setViewId(k.id)} className={`h-10 rounded-full px-4 font-extrabold ${on ? "bg-grape text-white" : "bg-white"}`}>
                {k.profile.name}
              </button>
            );
          })}
        </div>
      )}

      {ov.answers === 0 ? (
        <p className="mt-6 rounded-[22px] bg-white p-5 text-ink-soft">Noch keine Daten. Ab jetzt wird jede Aufgabe mitgeschrieben — nach ein paar Lektionen steht hier, was schon gut klappt und wo es noch hakt.</p>
      ) : (
        <>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              [String(ov.answers), "Aufgaben seit " + (ov.since ? dayLabel(ov.since) : "–")],
              [ov.acc === null ? "–" : pct(ov.acc), "gleich richtig (letzte 100)"],
              [`${week} Min`, "geübt in 7 Tagen"],
              [String(ov.activeDays), "Tage aktiv"],
            ].map(([v, l]) => (
              <div key={l} className="rounded-[20px] bg-white p-3 text-center">
                <div className="font-display text-2xl font-semibold">{v}</div>
                <div className="text-xs font-extrabold text-ink-soft">{l}</div>
              </div>
            ))}
          </div>

          <AnswerHistory key={other ? viewId : "own"} log={save.log}/>
          <section className="mt-4 rounded-[22px] bg-white p-4">
            <h2 className="font-display text-xl font-semibold">Fortschritt über die Zeit</h2>
            <p className="text-sm text-ink-soft">
              Bei automatisch gewählten Stufen hält die App die Aufgaben so schwer, dass etwa 80 % gleich klappen. Lernfortschritt zeigt sich deshalb daran, dass die <b>Stufe steigt</b> (1 = leicht, 5 = Meister).
              {levelChange !== null && (levelChange > 0.15 ? ` Seit ${withData[0].label}: +${levelChange.toFixed(1)} Stufen.` : levelChange < -0.15 ? ` Seit ${withData[0].label}: ${levelChange.toFixed(1)} Stufen (oft bei neuen, schwereren Themen).` : " Die Stufe ist zuletzt ungefähr gleich geblieben.")}
            </p>
            <h3 className="mt-3 text-sm font-extrabold">Ø Stufe pro Woche</h3>
            <LevelChart weeks={weeks} />
            {reports.some(r=>r.lastChoice)&&<p className="text-sm text-ink-soft">Selbst gewählte Stufen stehen unten beim jeweiligen Thema. Für die Fortschrittskurven zählen automatisch gewählte Aufgaben.</p>}
            <h3 className="mt-2 text-sm font-extrabold">Gleich richtig pro Woche (%)</h3>
            <AccuracyChart weeks={weeks} />
            {growth.length > 0 && (
              <>
                <h3 className="mt-3 text-sm font-extrabold">Pro Thema: Stufe am Anfang → jetzt</h3>
                <ul className="mt-1 flex flex-col gap-1 text-sm">
                  {growth.slice(0, 8).map((g) => (
                    <li key={g.id} className="flex items-center justify-between gap-2 border-b border-mist py-1">
                      <span className="font-extrabold">{g.title}</span>
                      <span className="whitespace-nowrap">
                        {g.from.toFixed(1)} → <b>{g.to.toFixed(1)}</b> {g.to - g.from > 0.3 ? <span className="text-leaf-dark">▲</span> : g.to - g.from < -0.3 ? <span className="text-rose-dark">▼</span> : null}
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>

          <section className="mt-4 rounded-[22px] bg-white p-4">
            <h2 className="font-display text-xl font-semibold">Übezeit (14 Tage)</h2>
            <div className="mt-3 flex h-28 items-end gap-1.5">
              {days.map((d) => (
                <div key={d.day} className="flex flex-1 flex-col items-center gap-1" title={`${dayLabel(d.day)}: ${d.minutes} Min, ${d.tasks} Aufgaben`}>
                  <div className="w-full rounded-t-md bg-grape" style={{ height: `${(d.minutes / maxMin) * 88}px`, minHeight: d.tasks ? 4 : 0 }} />
                  <span className="text-[9px] font-extrabold text-ink-soft">{dayLabel(d.day).replace(/\.\d+\.$/, ".")}</span>
                </div>
              ))}
            </div>
          </section>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <section className="rounded-[22px] bg-leaf-light p-4">
              <h2 className="font-display text-xl font-semibold text-leaf-dark">Das klappt schon gut</h2>
              {strong.length === 0 ? (
                <p className="mt-1 text-sm text-ink-soft">Noch nicht genug Daten — ab 8 Aufgaben pro Thema.</p>
              ) : (
                <ul className="mt-2 flex flex-wrap gap-2">
                  {strong.map((r) => (
                    <li key={r.id} className="rounded-full bg-white px-3 py-1 text-sm font-extrabold">
                      {r.title} · {pct(r.ratingAccuracy ?? r.acc)}{r.lastChoice?" bei der Einstufung":""}
                    </li>
                  ))}
                </ul>
              )}
            </section>
            <section className="rounded-[22px] bg-coin-light p-4">
              <h2 className="font-display text-xl font-semibold text-coin-dark">Hier hakt es noch</h2>
              {weak.length === 0 ? (
                <p className="mt-1 text-sm text-ink-soft">Ein Thema erscheint hier ab fünf Aufgaben, wenn weniger als 60 % der letzten Antworten gleich richtig waren.</p>
              ) : (
                <ul className="mt-2 flex flex-col gap-2">
                  {weak.map(r => <WeakTopic key={r.id} save={save} report={r} activeProfile={other === null}/>)}
                </ul>
              )}
            </section>
          </div>

          <section className="mt-4 rounded-[22px] bg-white p-4">
            <h2 className="font-display text-xl font-semibold">Alle Themen</h2>
            <p className="text-sm text-ink-soft">Trefferquote beim ersten Versuch (letzte 20 Aufgaben), Entwicklung, typische Antwortzeit, Stufe 1–5. Wähle ein Thema, um die passende Einzelübung zu sehen.</p>
            {WORLDS.map((w) => {
              const list = reports.filter((r) => r.world === w.id);
              if (list.length === 0) return null;
              return (
                <div key={w.id} className="mt-3">
                  <div className="text-sm font-extrabold tracking-wider text-ink-soft">{w.name.toUpperCase()}</div>
                  {list.map((r) => (
                    <details key={r.id} className="border-b border-mist"><summary className="cursor-pointer py-1.5 text-sm">
                      <span className="inline-flex w-[94%] items-center gap-2 align-middle">
                      <span className="w-32 shrink-0 font-extrabold sm:w-48">{r.title}</span>
                      <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-mist">
                        <span className="block h-full rounded-full" style={{ width: pct(r.acc), background: barColor(r) }} />
                      </span>
                      <span className="w-12 shrink-0 whitespace-nowrap text-right font-extrabold">{pct(r.acc)}</span>
                      <Trend t={r.trend} />
                      <span className="hidden w-12 text-right text-ink-soft sm:inline">{r.seconds}s</span>
                      <span className="hidden w-10 text-right text-ink-soft sm:inline">St. {r.level.toFixed(1)}</span>
                      <span className="w-10 text-right text-ink-soft">{r.count}×</span>
                      </span></summary>
                      {r.lastChoice&&<p className="my-1 text-sm">Zuletzt selbst gewählt: {r.lastChoice.mode==="easier"?"leichter":"kniffliger"} üben auf Stufe {r.lastChoice.level} von 5. Diese Versuche zählen zur Übezeit und Trefferquote. Die Einstufung beruht auf automatisch gewählten Aufgaben.</p>}
                      <ReportPracticeChoice owner={other===null?activeProfileId():null} skill={r.id}/>
                    </details>
                  ))}
                </div>
              );
            })}
          </section>
        </>
      )}
      <p className="mt-4 text-center text-xs text-ink-soft">Alle Daten bleiben auf diesem Gerät. Mit „Spielstand mitnehmen“ wandern sie mit.</p>
    </main>
  );
}
