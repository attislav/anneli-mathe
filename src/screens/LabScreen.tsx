"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { SCHOOL_PATH, SchoolRound } from "@/game/schoolAssignment";
import { PathSkillRound } from "@/game/pathPractice";
import { operations, stages } from "@/game/withoutCarry";
import { getSkill } from "@/game/skills";
import { ReportPracticeRound } from "@/game/reportPractice";
import { LAB_GROUPS } from "@/game/schoolSelection";
import { TopicLink, TopicStartLink } from "./TopicLink";
import { ChartNoAxesColumn, Blocks, BusFront, CalendarDays, Check, Cpu, FlaskConical, Grid3X3, ListChecks, Route, ShoppingBasket, SquarePlus, X } from "lucide-react";
import { LAB_TOPICS, LabRound, type LabTopic } from "@/game/lab";
import {TournamentRound} from "@/game/pauseTournament";
import {TournamentNote,TournamentWork} from "@/lesson/PauseTournament";
import { TheaterRound } from "@/game/classTheater";
import { TheaterNote, TheaterWork } from "@/lesson/ClassTheater";
import { MarbleRound } from "@/game/marbleTest";
import { MarbleWork, MarbleNote } from "@/lesson/MarbleTest";
import { ReadingRound } from "@/game/readingCorner";
import { ReadingWork, CornerNote } from "@/lesson/ReadingCorner";
import { TripRound } from "@/game/classTrip";
import { PersonalRound, ratingTitle } from "@/game/personalPractice";
import { ComparisonRound } from "@/game/comparisonClinic";
import { DivisionClinicRound } from "@/game/divisionClinic";
import { ClinicRound } from "@/game/clinic";
import { StrategyRound } from "@/game/strategyPractice";
import { busTime } from "@/game/busTable";
import { fmtMoney } from "@/game/money";
import { activeProfileId, needsProfilePick, useSave } from "@/game/state";
import { TaskView } from "@/lesson/formats";
import { WordHelp } from "@/lesson/WordHelp";
import { SkillStation, coverageHref } from "./SkillStation";
import { Scratchpad } from "@/lesson/Scratchpad";
import { Button } from "@/ui/Button";
import { BottomNav, Splash } from "@/ui/chrome";
import { Onboarding } from "./Onboarding";
import { ProfilePicker } from "./ProfilePicker";
import { SampleVisit } from "@/game/labSamples";
import { LabSearch, RoundSize } from "./LabSearch";
import { LabSamples } from "./LabSamples";
import { PartnerWall } from "./PartnerWall";
import { PartnerSurvey } from "./PartnerSurvey";
import { PartnerConference } from "./PartnerConference";
import { PartnerRiddle } from "./PartnerRiddle";
import { PartnerTrail } from "./PartnerTrail";
import { lastLabArea, learningGoals, LearningRound, rememberLabArea, type LearningGoal } from "@/game/learningGoals";
import { DrawRoute } from "@/lesson/ChangeRoute";
import { GoalParts } from "@/lesson/GoalParts";
import { LabNoteRound, removeLabNote } from "@/game/labNoteRound";
import type { LabNote } from "@/game/labNotes";
import { ThinkFurther } from "@/lesson/ThinkFurther";
import { thinkFurther } from "@/game/thinkFurther";

const cards = {
  questions: { Icon: ListChecks, color: "bg-grape-light" },
  split: { Icon: Grid3X3, color: "bg-leaf-light" },
  rope: { Icon: Route, color: "bg-sun-light" },
  viewpoint: { Icon: Route, color: "bg-sky-light" },
  wallLab: { Icon: SquarePlus, color:"bg-grape-light" },
  packets: { Icon: SquarePlus, color: "bg-grape-light" },
  tiles: { Icon: Blocks, color: "bg-coin-light" },
  survey: { Icon: ListChecks, color: "bg-leaf-light" },
  walk: { Icon: Route, color:"bg-sky-light" },
  shapeFamily: { Icon: Grid3X3, color:"bg-sky-light" },
  groupRates: { Icon: ShoppingBasket, color:"bg-sky-light" },
  tareScale: { Icon: ListChecks, color:"bg-leaf-light" },
  stopwatch: { Icon: ListChecks, color:"bg-sun-light" },
  weatherDiary: { Icon: ListChecks, color:"bg-sky-light" },
  roundReport: { Icon: ListChecks, color:"bg-sky-light" },
  stamps: { Icon: Blocks, color:"bg-sky-light" },
  crossTable: { Icon: Grid3X3, color:"bg-sky-light" },
  numberWords: { Icon: ListChecks, color:"bg-sky-light" },
  bagChances: { Icon: ChartNoAxesColumn, color:"bg-sky-light" },
  rodMeasure: { Icon: Route, color:"bg-leaf-light" },
  glueStrips: { Icon: Route, color:"bg-sky-light" },
  scaleMap: { Icon: Route, color:"bg-sky-light" },
  twiceMore: { Icon: SquarePlus, color:"bg-sky-light" },
  restPacking: { Icon: ShoppingBasket, color:"bg-sky-light" },
  middle: { Icon: Route, color:"bg-sky-light" },
  bread: { Icon: ShoppingBasket, color:"bg-sky-light" },
  nearDoubles: { Icon: SquarePlus, color:"bg-sky-light" },
  shadowBuild: { Icon: Blocks, color:"bg-sky-light" },
  queue: { Icon: Route, color:"bg-sky-light" },
  sumGap: { Icon: Blocks, color:"bg-sky-light" },
  countTrail: { Icon: Blocks, color:"bg-sky-light" },
  robotPace: { Icon: Route, color:"bg-sky-light" },
  reverseChain: { Icon: Cpu, color:"bg-grape-light" },
  columnAdd: { Icon: SquarePlus, color: "bg-sky-light" },
  columnSubtract: { Icon: Grid3X3, color: "bg-grape-light" },
  calibration: { Icon: FlaskConical, color:"bg-sky-light" },
  chartScales: { Icon: ChartNoAxesColumn, color:"bg-grape-light" },
  connection: { Icon: BusFront, color:"bg-sky-light" },
  bus: { Icon: BusFront, color: "bg-sun-light" },
  window: { Icon: Grid3X3, color: "bg-sky-light" },
  questionCards: { Icon: ListChecks, color:"bg-grape-light" },
  detective: { Icon: ListChecks, color: "bg-sky-light" },
  chocolate: { Icon: Grid3X3, color: "bg-coin-light" },
  sharedTime: { Icon: CalendarDays, color: "bg-sky-light" },
  morning: { Icon: ListChecks, color: "bg-sky-light" },
  claims: { Icon: ListChecks, color: "bg-grape-light" },
  ways: { Icon: Route, color: "bg-leaf-light" },
  methods: { Icon: SquarePlus, color: "bg-coin-light" },
  map: { Icon: Grid3X3, color: "bg-sky-light" },
  juice: { Icon: FlaskConical, color: "bg-coin-light" },
  tower: { Icon: Blocks, color: "bg-sky-light" },
  family: { Icon: SquarePlus, color: "bg-sky-light" },
  clarify: { Icon: ListChecks, color: "bg-grape-light" },
  rest: { Icon: Blocks, color: "bg-coin-light" },
  balance: { Icon: SquarePlus, color: "bg-sky-light" },
  monthLoan: { Icon: CalendarDays, color:"bg-leaf-light" },
  weekly: { Icon: CalendarDays, color: "bg-sky-light" },
  code: { Icon: Cpu, color: "bg-grape-light" },
  stairs: { Icon: Route, color: "bg-sky-light" },
  wheelChance: { Icon: Grid3X3, color: "bg-coin-light" },
  library: { Icon: ListChecks, color: "bg-sun-light" },
  covered: { Icon: Blocks, color: "bg-sun-light" },
  boxes: { Icon: Blocks, color: "bg-sun-light" },
  cubeNet: { Icon: Blocks, color: "bg-sky-light" },
  rollCube: { Icon: Blocks, color: "bg-grape-light" },
  dotWays: { Icon: Grid3X3, color: "bg-leaf-light" },
  fractionBands: {Icon:Grid3X3,color:"bg-grape-light"},
  portions: { Icon: Grid3X3, color: "bg-coin-light" },
  growth: { Icon: Grid3X3, color: "bg-leaf-light" },
  ribbon: { Icon: Blocks, color: "bg-grape-light" },
  exchange: { Icon: ShoppingBasket, color: "bg-coin-light" },
  receipt: { Icon: ShoppingBasket, color: "bg-coin-light" },
  flagChain: { Icon: Grid3X3, color:"bg-sky-light" },
  attributes: { Icon: Grid3X3, color: "bg-grape-light" },
  targetSteps: { Icon: SquarePlus, color: "bg-sky-light" },
  paperPunch: { Icon: Grid3X3, color:"bg-grape-light" },
  foldCorner: { Icon: Grid3X3, color: "bg-sky-light" },
  pegs: { Icon: Grid3X3, color: "bg-sun-light" },
  strips: { Icon: Blocks, color: "bg-grape-light" },
  estimateLine: { Icon: Route, color: "bg-sky-light" },
  folds: { Icon: Grid3X3, color: "bg-grape-light" },
  bag: { Icon: ListChecks, color: "bg-sun-light" },
  swap: { Icon: SquarePlus, color: "bg-sky-light" },
  parcels: { Icon: ShoppingBasket, color: "bg-coin-light" },
  equalFence: { Icon: Grid3X3, color: "bg-leaf-light" },
  fence: { Icon: Grid3X3, color: "bg-leaf-light" },
  wheels: { Icon: ListChecks, color: "bg-sky-light" },
  repack: { Icon: Blocks, color: "bg-leaf-light" },
  recipe: { Icon: ShoppingBasket, color: "bg-leaf-light" },
  pencils: { Icon: Blocks, color: "bg-sun-light" },
  boundWords: {Icon:ListChecks,color:"bg-leaf-light"},
  openVotes: { Icon: ListChecks, color: "bg-grape-light" },
  pictures: { Icon: ListChecks, color: "bg-grape-light" },
  machine: { Icon: Cpu, color: "bg-leaf-light" },
  cubes: { Icon: Blocks, color: "bg-grape-light" },
  shopping: { Icon: ShoppingBasket, color: "bg-coin-light" },
  shops: { Icon: ListChecks, color: "bg-coin-light" },
  calendar: { Icon: CalendarDays, color: "bg-sky-light" },
  pairs: { Icon: SquarePlus, color: "bg-rose-light" },
  route: { Icon: Route, color: "bg-sun-light" },
};

export function LabScreen() {
  const save = useSave();
  if (!save) return <Splash />;
  if (needsProfilePick()) return <ProfilePicker />;
  if (!save.profile) return <Onboarding />;
  const owner = activeProfileId();
  return <LabMenu key={owner} owner={owner} topics={save.schoolTopics} notes={save.labNotes} />;
}

export function LabMenu({ owner, topics, notes=[] }: { owner: string; topics: LabTopic[]; notes?:LabNote[] }) {
  const [partner, setPartner] = useState<"menu"|"wall"|"survey"|"trail"|"riddle"|"conference"|null>(null);
  const [searchQuery, setSearchQuery] = useState<string | null>(null);
  const [visit] = useState(() => new SampleVisit());
  const [size,setSize]=useState<1|5>(5);
  const [area, setArea] = useState(() => lastLabArea(owner));
  const group = LAB_GROUPS[area];
  const [round, setRound] = useState<LabRound | TournamentRound | TheaterRound | MarbleRound | ReadingRound | TripRound | LearningRound | LabNoteRound | null>(null);
  const chooseArea = (i: number) => { setArea(i); rememberLabArea(owner,i); };
  const start = (topic: LabTopic, length:1|5) => {
    chooseArea(LAB_GROUPS.findIndex(g => (g.topics as readonly LabTopic[]).includes(topic)));
    setRound(new LabRound(topic, owner,length));
  };
  const startTournament=()=>setRound(new TournamentRound(owner));
  const startTheater = () => setRound(new TheaterRound(owner));
  const startMarbles = () => setRound(new MarbleRound(owner));
  const startCorner = () => setRound(new ReadingRound(owner));
  const startTrip = () => setRound(new TripRound(owner));
  const startGoal = (goal: LearningGoal) => setRound(new LearningRound(owner,goal));
  if (partner === "wall") return <PartnerWall onBack={() => setPartner("menu")} />;
  if (partner === "survey") return <PartnerSurvey onBack={() => setPartner("menu")} />;
  if (partner === "conference") return <PartnerConference onBack={() => setPartner("menu")} />;
  if (partner === "riddle") return <PartnerRiddle onBack={() => setPartner("menu")} />;
  if (partner === "trail") return <PartnerTrail onBack={() => setPartner("menu")} />;
  if (partner === "menu") return <main className="mx-auto grid min-h-dvh max-w-xl content-start gap-3 bg-mist p-5">
    <button className="min-h-11 justify-self-start underline" onClick={()=>setPartner(null)}>← Zum Labor</button>
    <h1 className="font-display text-3xl">Partnerwerkstatt</h1><p>Ein Kind bereitet vor, das andere löst. Danach könnt ihr tauschen.</p>
    <Button onClick={()=>setPartner("wall")}>Meine Zahlenmauer</Button>
    <Button tone="sky" onClick={()=>setPartner("survey")}>Unsere Umfrage</Button>
    <Button tone="white" onClick={()=>setPartner("conference")}>Unsere Rechenkonferenz</Button>
    <Button tone="sky" onClick={()=>setPartner("riddle")}>Erfinde ein eindeutiges Zahlenrätsel</Button>
    <Button tone="white" onClick={()=>setPartner("trail")}>Eine Fehlerspur bauen</Button>
  </main>;
  if (round) return <LabActivity key={round.id} round={round} backLabel={searchQuery === null ? undefined : "Zurück zu den Suchergebnissen"}
    onBack={() => {if(round instanceof TournamentRound || round instanceof TheaterRound || round instanceof ReadingRound || round instanceof MarbleRound)round.close();setRound(null);}} onReplay={round instanceof TournamentRound ? startTournament : round instanceof TheaterRound ? startTheater : round instanceof MarbleRound ? startMarbles : round instanceof ReadingRound ? startCorner : round instanceof LabNoteRound ? () => setRound(null) : round instanceof TripRound ? startTrip : round instanceof LearningRound ? () => startGoal(round.goal) : () => setRound(round.replay())} />;
  if (searchQuery !== null) return <LabSearch query={searchQuery} setQuery={setSearchQuery} size={size}
    setSize={setSize} start={start} back={()=>setSearchQuery(null)}/>;
  return <main className="mx-auto min-h-dvh max-w-xl bg-mist px-4 pb-28 pt-6">
    <header className="mb-5 rounded-3xl bg-leaf-light p-5">
      <div className="flex items-center gap-4"><FlaskConical aria-hidden size={46} className="shrink-0 text-leaf-dark" />
        <div><h1 className="font-display text-4xl">Mathe-Labor</h1>
          <p>Wähle einen Lernbereich und probiere eine Aufgabe aus.</p></div></div>
      <button type="button" className="mt-3 min-h-11 rounded-xl bg-white px-4 font-bold" onClick={()=>setSearchQuery("")}>Aufgabe finden</button>
      <LabSamples visit={visit} size={size} onStart={start} />
      <Link href={coverageHref} className="inline-flex min-h-11 items-center underline">Labor und Lernpfad vergleichen</Link>
    </header>
    {notes.length>0 && <details className="mb-3 rounded-xl bg-white px-3">
      <summary className="cursor-pointer py-3 font-bold">Mein Merkzettel ({notes.length})</summary>
      <ul className="grid gap-2 pb-3">{notes.map(note=><li key={note.topic} className="grid gap-1 rounded-xl border-2 p-1"><button type="button"
        aria-label={LAB_TOPICS[note.topic].title+" auf Stufe "+note.level+" üben"}
        className="grid min-h-11 w-full rounded-xl bg-sky-light p-2 text-left" onClick={()=>setRound(new LabNoteRound(owner,note))}>
        <strong>{LAB_TOPICS[note.topic].title} · Stufe {note.level}</strong><span>{LAB_TOPICS[note.topic].prompt}</span></button>
        <button type="button" className="min-h-11 justify-self-start px-2 underline" aria-label={LAB_TOPICS[note.topic].title+" vom Merkzettel nehmen"}
          onClick={()=>removeLabNote(owner,note)}>Vom Merkzettel nehmen</button></li>)}</ul>
    </details>}
    <Link href={SCHOOL_PATH} className="mb-2 block rounded-2xl bg-grape-light px-4 py-2">
      <span className="font-display text-xl">Mein Schulauftrag</span>
      <span className="ml-2 text-sm">{topics.length ? topics.map(t => LAB_TOPICS[t].title).join(" · ") : "Themen auswählen"}</span>
    </Link>
    <details className="mb-4 rounded-xl bg-white px-3"><summary className="cursor-pointer py-3">Projekte und Hilfen</summary>
      <div className="grid grid-cols-2 gap-1 pb-3">
        <button className="min-h-11 rounded-xl bg-leaf-light px-2" onClick={startTournament}>Unser Pausenturnier</button>
        <button className="min-h-11 rounded-xl bg-sun-light px-2" onClick={startTheater}>Sitzplan fürs Klassentheater</button>
        <button className="min-h-11 rounded-xl bg-sky-light px-2" onClick={startMarbles}>Unsere Murmelbahn im Test</button>
        <button className="min-h-11 rounded-xl bg-leaf-light px-2" onClick={startCorner}>Wir richten eine Leseecke ein</button>
        <button className="min-h-11 rounded-xl bg-sun-light px-2" onClick={startTrip}>Unser Klassenausflug</button>
        <button className="min-h-11 rounded-xl bg-sky-light px-2" onClick={() => setPartner("menu")}>Partnerwerkstatt</button>
        <Link className="rounded-xl bg-mist p-2 text-center" href="/labor/rechenwege/">Meine Rechenwege</Link>
        <Link className="rounded-xl bg-mist p-2 text-center" href="/labor/sprechstunde/">Mathe-Sprechstunde</Link>
      </div></details>
    <fieldset className="mb-4 grid grid-cols-2 gap-2"><legend className="font-display text-xl">Lernbereich wählen</legend>
      {LAB_GROUPS.map((g,i) => <button key={g.title} type="button" aria-pressed={area===i} onClick={() => chooseArea(i)}
        className={"min-h-12 rounded-xl border-2 px-2 " + (area===i ? "border-grape bg-grape-light" : "border-transparent bg-white")}>{g.title}</button>)}
    </fieldset>
    <section key={group.title} className="mb-5">
      <h2 className="mb-2 font-display text-xl">{group.title}</h2>
      {(Object.keys(learningGoals) as LearningGoal[]).filter(key => learningGoals[key].area === area).map(key =>
        <button key={key} className="mb-3 w-full rounded-2xl bg-sun-light p-3 text-left" onClick={() => startGoal(key)}>
          <strong>{learningGoals[key].title}</strong> · 3 Aufgaben</button>)}
      <RoundSize size={size} onChange={setSize}/>
      <div className="grid gap-3 min-[380px]:grid-cols-2">
      {group.topics.map(topic => {
        const { Icon, color } = cards[topic];
        const { title, prompt } = LAB_TOPICS[topic];
        return <TopicStartLink key={topic} topic={topic} onStart={() => start(topic,size)}
          className="grid content-start justify-items-start gap-1 rounded-3xl bg-white p-4 text-left shadow-[0_4px_0_#dedbed] focus-visible:outline-4">
          <span className={`mb-1 rounded-2xl p-2.5 ${color}`}><Icon aria-hidden size={28} /></span>
          <span className="font-display text-xl">{title}</span><span className="text-sm text-ink-soft">{prompt}</span>
        </TopicStartLink>;
      })}
      </div>
    </section>
    <BottomNav />
  </main>;
}

function TripNote({ round, completed }: { round: TripRound; completed: number }) {
  const { appointment, chosen, wait, budget, snacks } = round.plan;
  return <section aria-label="Ausflugszettel" className="grid gap-1 rounded-2xl bg-sun-light p-4 text-left">
    <h2 className="font-display text-xl">Unser Ausflugszettel</h2>
    <p>Führung im Museum um {busTime(appointment)} Uhr</p>
    {completed >= 1 && <p>{chosen.name} · Schule {busTime(chosen.departure)} → Museum {busTime(chosen.arrival)} Uhr</p>}
    {completed >= 2 && <p>Wartezeit am Museum: {wait} Minuten</p>}
    {completed >= 3 && <p>Picknick: {snacks.join(" und ")} für {fmtMoney(budget)}</p>}
  </section>;
}

export function LabActivity({ round, onBack, onReplay, backLabel }: { round: LabRound | PathSkillRound | TournamentRound | TheaterRound | MarbleRound | ReadingRound | TripRound | SchoolRound | ClinicRound | PersonalRound | ComparisonRound | DivisionClinicRound | StrategyRound | LearningRound | LabNoteRound; onBack: () => void; onReplay: () => void; backLabel?: string }) {
  const [state, setState] = useState(round.state);
  const [remembered,setRemembered]=useState("");
  const { task, number, status, firstRight } = state;
  const tournament=round instanceof TournamentRound ? round : null;
  const theater = round instanceof TheaterRound ? round : null;
  const personal = round instanceof PersonalRound ? round : null;
  const marbles = round instanceof MarbleRound ? round : null;
  const corner = round instanceof ReadingRound ? round : null;
  const trip = round instanceof TripRound ? round : null;
  const school = round instanceof SchoolRound ? round : null;
  const clinic = round instanceof ComparisonRound || round instanceof ClinicRound || round instanceof DivisionClinicRound;
  const savedStrategy = round instanceof StrategyRound;
  const title = round instanceof PathSkillRound ? getSkill(round.skill).title : tournament ? "Unser Pausenturnier" : personal ? "Für mich üben" : theater ? "Sitzplan fürs Klassentheater" : marbles ? "Unsere Murmelbahn im Test" : corner ? "Wir richten eine Leseecke ein" : round instanceof LabNoteRound ? LAB_TOPICS[round.note.topic].title : round instanceof LabRound ? LAB_TOPICS[round.topic].title : round instanceof LearningRound ? learningGoals[round.goal].title :
    school ? "Mein Schulauftrag" : clinic ? "Mathe-Sprechstunde" : savedStrategy ? "Mein Rechenweg" : "Unser Klassenausflug";
  const heading = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (status === "ask" || status === "done") heading.current?.focus();
    else feedback.current?.focus();
  }, [task.id, status]);

  if (status === "done") return <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-4 bg-leaf-light p-6 text-center">
    <Check aria-hidden className="mx-auto rounded-full bg-white p-3 text-leaf-dark" size={64} />
    <h1 tabIndex={-1} ref={heading} className="font-display text-3xl">{tournament ? "Euer Turnierplan steht!" : theater ? "Die Eintrittskarten sind fertig!" : marbles ? "Euer Versuch ist ausgewertet!" : corner ? "Eure Leseecke ist geplant!" : trip ? "Euer Ausflug ist geplant!" : "Runde beendet!"}</h1>
    {personal && <ul className="grid gap-1 rounded-xl bg-white p-3">{personal.plan.map(step=><li key={step.skill}>{step.role} · {ratingTitle(step.skill)}</li>)}</ul>}
    {tournament && <TournamentNote round={tournament}/>}
    {theater && <TheaterNote round={theater}/>}
    {marbles && <MarbleNote round={marbles} completed={3}/>}
    {corner && <CornerNote round={corner} completed={3}/>}
    {trip && <TripNote round={trip} completed={round.count} />}
    {school && <ul className="grid gap-1 rounded-2xl bg-white p-4 text-left">
      {[...school.results].map(([topic, right]) => <li key={topic}>{LAB_TOPICS[topic].title}: {right} von 2 beim ersten Versuch</li>)}
    </ul>}
    <p>{title} · {firstRight} von {round.count} {round.count===1?"Aufgabe":"Aufgaben"} gleich beim ersten Versuch gelöst.</p>
    {round instanceof LabRound && <TopicLink topic={round.topic}/>}
    {(round instanceof LabRound || round instanceof PathSkillRound) && <SkillStation skill={round instanceof LabRound?LAB_TOPICS[round.topic].skillId:round.skill}/>}
    {round instanceof LearningRound && <ThinkFurther key={round.id} item={thinkFurther(round)}/>}
    {round instanceof ReportPracticeRound ? <Button onClick={onBack}>Zum Lernpfad</Button> :
      round instanceof LabNoteRound ? <><Button onClick={()=>{round.finish(true);onBack();}}>Auf meinem Merkzettel behalten</Button>
      <Button tone="white" onClick={()=>{round.finish(false);onBack();}}>Abhaken und vom Merkzettel nehmen</Button></> :
      <><Button onClick={onReplay}>{(round instanceof LabRound || round instanceof PathSkillRound) && round.size===1 ? "Noch eine neue Aufgabe zu diesem Thema" : tournament ? "Neues Turnier planen" : theater ? "Neu buchen" : marbles ? "Neuen Versuch starten" : corner ? "Neue Leseecke planen" : trip ? "Neuen Ausflug planen" : clinic || savedStrategy ? "Mit anderen Zahlen üben" : "Noch eine Runde"}</Button>
    <Button tone="white" onClick={onBack}>{backLabel ?? (school ? "Auftrag ansehen und ändern" : trip || corner || marbles || theater || tournament ? "Zurück zum Labor" : clinic ? "Zur Sprechstunde" : savedStrategy ? "Zu meinen Rechenwegen" : "Anderes Thema wählen")}</Button></>}
  </main>;

  return <main className="mx-auto grid min-h-dvh max-w-xl content-start gap-4 bg-mist p-4 pb-10">
    {backLabel && <button onClick={onBack} className="min-h-11 justify-self-start rounded-xl bg-white px-3">{backLabel}</button>}
    <header className="flex items-center justify-between gap-2">
      {!backLabel && <button onClick={onBack} aria-label="Runde beenden und Thema wählen" className="rounded-2xl bg-white p-3"><X aria-hidden /></button>}
      <span className="font-display text-xl">{title}</span><span>Aufgabe {number} von {round.count}</span>
    </header>
    <progress value={number - 1} max={round.count} aria-label="Erledigte Aufgaben" className="h-3 w-full accent-green-600" />
    {round instanceof PathSkillRound && round.fixed && <p className="font-bold">{operations[round.fixed.mode]} · {stages.find(stage=>stage.level===task.level)?.name}</p>}
    {round.challenge!=="auto"&&<p className="text-sm text-ink-soft">{round.challenge==="easier"?"Leichter üben":"Kniffliger üben"} · Stufe {task.level} von 5</p>}
    {marbles && <MarbleNote round={marbles} completed={number-1+Number(status==="right"||status==="reveal")}/>}
    {corner && <CornerNote round={corner} completed={number-1+Number(status==="right"||status==="reveal")}/>}
    {trip && <TripNote round={trip} completed={number - 1 + Number(status === "right" || status === "reveal")} />}
    {personal && <p className="rounded-xl bg-leaf-light p-3"><strong>{personal.plan[number-1].role} · {ratingTitle(personal.plan[number-1].skill)}</strong><br/>{personal.plan[number-1].reason}</p>}
    <h1 ref={heading} tabIndex={-1} className="font-display text-2xl leading-tight">{task.question}</h1>
    <WordHelp key={"words-"+task.id} text={task.question}/>
    {trip && number === 1 && <table className="rounded-xl bg-white text-center">
      <caption>Fahrplan zum Museum</caption>
      <thead><tr><th scope="col">Bus</th><th scope="col">Abfahrt Schule</th><th scope="col">Ankunft Museum</th></tr></thead>
      <tbody>{trip.plan.timetable.map(bus => <tr key={bus.name}><th scope="row">{bus.name}</th><td>{busTime(bus.departure)}</td><td>{busTime(bus.arrival)}</td></tr>)}</tbody>
    </table>}
    {tournament ? <TournamentWork key={task.id} round={tournament} refresh={()=>setState(tournament.state)}/> : theater ? <TheaterWork key={task.id} round={theater} refresh={()=>setState(theater.state)}/> : marbles ? <MarbleWork key={task.id} round={marbles} refresh={()=>setState(marbles.state)}/> :
      corner ? <ReadingWork key={task.id} round={corner} refresh={()=>setState(corner.state)}/> :
      round instanceof LearningRound && round.goal === "numbers" && number === 1 ?
      <GoalParts key={task.id} status={status} onCheck={(left,right) => setState(round.submitParts(task.id,left,right))} /> :
      round instanceof LearningRound && round.goal === "routes" && number === 1 && task.format === "draw-route" ?
      <DrawRoute key={task.id} task={task} status={status} onRoute={route => setState(round.submitRoute(task.id,route))}
        onAnswer={(correct,hint) => setState(round.answer(task.id,correct,hint))}/> :
      <TaskView key={task.id} task={task} status={status} onAnswer={(correct, hint, given) => setState(round.answer(task.id, correct, hint, given))} />}
    <Scratchpad key={"sheet-"+task.id}/>
    {status !== "ask" && <div ref={feedback} tabIndex={-1} className="grid gap-3 rounded-3xl bg-white p-4">
      <h2 className="font-display text-xl">{status === "right" ? "Richtig!" : status === "wrong" ? "Ein Tipp für dich" : "So geht es"}</h2>
      {status !== "right" && <p>{status === "wrong" ? state.hint || task.hint : task.solution}</p>}
      {round instanceof LabRound && (status==="right" || status==="reveal") &&
        <button type="button" className="min-h-11 rounded-xl border-2 px-2" disabled={remembered===task.id}
          onClick={()=>{if(round.remember(task.id))setRemembered(task.id);}}>{remembered===task.id?"Auf deinem Merkzettel":"Das möchte ich nochmal üben"}</button>}
      <Button size="md" onClick={() => setState(round.advance(task.id))}>
        {status === "wrong" ? "Noch einmal versuchen" : number === round.count ? (tournament ? "Turnierplan ansehen" : theater ? "Eintrittskarten ansehen" : marbles ? "Protokoll ansehen" : corner ? "Leseeckenplan ansehen" : trip ? "Ausflugsplan ansehen" : "Runde abschließen") : "Nächste Aufgabe"}
      </Button>
    </div>}
  </main>;
}
