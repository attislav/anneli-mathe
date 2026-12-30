"use client";

// Die Aufgaben-Formate. Jedes bekommt seine Aufgabe und meldet über
// `onAnswer(richtig)` zurück. Während Rückmeldung läuft, ist `locked` an.

import { useState } from "react";
import { NumPad } from "./NumPad";
import { DigitBuildView, PairView, RuleView } from "./NumberPuzzles";
import { GridRoute } from "./GridRoute";
import { LengthStrips } from "./LengthStrips";
import { HundredWindow } from "./HundredWindow";
import { BusTable } from "./BusTable";
import { ClassSurvey } from "./ClassSurvey";
import { SnackPair } from "./SnackPair";
import { TileFloor } from "./TileFloor";
import { WallLab } from "./WallLab";
import { SumPacket } from "./SumPacket";
import { TableView } from "./TableView";
import { EstimateRope } from "./EstimateRope";
import { SplitArray } from "./SplitArray";
import { WriteQuestion } from "./WriteQuestion";
import { ShopList } from "./ShopList";
import { QuestionCards } from "./QuestionCards";
import { NumberDetective } from "./NumberDetective";
import { ChocolateShare } from "./ChocolateShare";
import { MorningPlan } from "./MorningPlan";
import { ParityClaim } from "./ParityClaim";
import { WayTable } from "./WayTable";
import { TwoWays } from "./TwoWays";
import { SiteMap } from "./SiteMap";
import { Juice } from "./Juice";
import { Tower } from "./Tower";
import { FactFamily } from "./FactFamily";
import { ClarifyStory } from "./ClarifyStory";
import { Remainders } from "./Remainders";
import { Balance } from "./Balance";
import { MonthLoan } from "./MonthLoan";
import { Weekly } from "./Weekly";
import { DrawRoute, RouteTurn } from "./ChangeRoute";
import { VoteChart, VoteChange } from "./VoteDecision";
import { SymbolCode } from "./SymbolCode";
import { SharedTime } from "./SharedTime";
import { StairProgram } from "./StairProgram";
import { FairWheel } from "./FairWheel";
import { LibraryDuty } from "./LibraryDuty";
import { CoveredCounters } from "./CoveredCounters";
import { BoxOrder } from "./BoxOrder";
import { CubeNet } from "./CubeNet";
import { RollCube } from "./RollCube";
import { DotWays } from "./DotWays";
import { FractionBands } from "./FractionBands";
import { PortionCompare } from "./PortionCompare";
import { GrowingFigure } from "./GrowingFigure";
import { PatternRibbon } from "./PatternRibbon";
import { CoinExchange } from "./CoinExchange";
import { Receipt } from "./Receipt";
import { FlagChain } from "./FlagChain";
import { AttributeSort } from "./AttributeSort";
import { TargetSteps } from "./TargetSteps";
import { GeoBoard } from "./GeoBoard";
import { StoryStrips } from "./StoryStrips";
import { ComparisonStory } from "./ComparisonClinic";
import { DivisionMeaning } from "./DivisionClinic";
import { LineEstimate } from "./LineEstimate";
import { FoldLines } from "./FoldLines";
import { DrawBag } from "./DrawBag";
import { DigitSwap } from "./DigitSwap";
import { ParcelMass } from "./ParcelMass";
import { EqualFence } from "./EqualFence";
import { GardenFence } from "./GardenFence";
import { WheelOrders } from "./WheelOrders";
import { KilometreWalk } from "./KilometreWalk";
import { ShapeFamily } from "./ShapeFamily";
import { GroupRates } from "./GroupRates";
import { TareScale } from "./TareScale";
import { Stopwatch } from "./Stopwatch";
import { WeatherDiary } from "./WeatherDiary";
import { RoundedReport } from "./RoundedReport";
import { SolidStamps } from "./SolidStamps";
import { CrossTable } from "./CrossTable";
import { NumberWords } from "./NumberWords";
import { BagChances } from "./BagChances";
import { RodMeasure } from "./RodMeasure";
import { GlueStrips } from "./GlueStrips";
import { ScaleMap } from "./ScaleMap";
import { TwiceOrMore } from "./TwiceOrMore";
import { RestPacking } from "./RestPacking";
import { NumberMiddle } from "./NumberMiddle";
import { ShareBread } from "./ShareBread";
import { NearDoubles } from "./NearDoubles";
import { ShadowBuild } from "./ShadowBuild";
import { QueueLine } from "./QueueLine";
import { SumGap } from "./SumGap";
import { CountTrail } from "./CountTrail";
import { RobotPace } from "./RobotPace";
import { ReverseChain } from "./ReverseChain";
import { Calibration } from "./Calibration";
import { ChartScales } from "./ChartScales";
import { Connection } from "./Connection";
import { ColumnMath } from "./ColumnMath";
import { ProductSteps } from "./ProductSteps";
import { WrittenSteps } from "./WrittenSteps";
import { PaperPunch } from "./PaperPunch";
import { FoldCorner } from "./FoldCorner";
import { PencilOrders } from "./PencilOrders";
import { BoundWords } from "./BoundWords";
import { OpenVotes } from "./OpenVotes";
import { Repack } from "./Repack";
import { GroupRecipe } from "./GroupRecipe";
import { Pictogram } from "./Pictogram";
import { BasketView, CalendarView, CubeView, EstimateView, MachineView } from "./Discoveries";
export { NumPad } from "./NumPad";
import { JumpView, ExchangeView, ArrayView } from "./mathMaterials";
import type { BarBuildTask, ChoiceTask, ClockSetTask, CompareTask, MirrorTask, PatternTask, RulerTask, InputTask, MoneyBuildTask, NumberLineTask, ShareTask, Task, TensOnesTask, Visual, WallTask } from "@/game/types";
import { PlateArt, TreatIcon } from "@/ui/Bakery";
import { ClockFace, HOUR_COLOR, MINUTE_COLOR } from "@/ui/Clock";
import { ShapeGroup, ShapeIcon, SolidArt } from "@/ui/Shapes";
import { cmWidth, RULER_PAD, RulerItemArt, RulerScale } from "@/ui/Ruler";
import { MoneyPiece, MoneyRow } from "@/ui/Money";
import { breakDown, fmtMoney } from "@/game/money";
import { BarChart, TallyTable } from "@/ui/Detective";
import { sfx } from "@/game/sound";
import { Button } from "@/ui/Button";

export type Status = "ask" | "right" | "wrong" | "reveal";

export type FormatProps<T extends Task> = { task: T; status: Status; onAnswer: (correct: boolean, hint?: string, given?: string) => void; allowStrategySave?:boolean };

export function TaskView(props: FormatProps<Task>) {
  const { task } = props;
  switch (task.format) {
    case "draw-route":
      return <DrawRoute {...props} task={task} />;
    case "route-turn":
      return <RouteTurn {...props} task={task} />;
    case "vote-chart":
      return <VoteChart {...props} task={task} />;
    case "vote-change":
      return <VoteChange {...props} task={task} />;
    case "symbol-code":
      return <SymbolCode {...props} task={task} />;
    case "shared-time":
      return <SharedTime {...props} task={task} />;
    case "stair-program":
      return <StairProgram {...props} task={task} />;
    case "fair-wheel":
      return <FairWheel {...props} task={task} />;
    case "library-duty":
      return <LibraryDuty {...props} task={task} />;
    case "covered-counters":
      return <CoveredCounters {...props} task={task} />;
    case "box-order":
      return <BoxOrder {...props} task={task} />;
    case "cube-net":
      return <CubeNet {...props} task={task} />;
    case "roll-cube":
      return <RollCube {...props} task={task} />;
    case "dot-ways":
      return <DotWays {...props} task={task} />;
    case "fraction-bands":
      return <FractionBands {...props} task={task}/>;
    case "portion-compare":
      return <PortionCompare {...props} task={task} />;
    case "growing-figure":
      return <GrowingFigure {...props} task={task} />;
    case "pattern-ribbon":
      return <PatternRibbon {...props} task={task} />;
    case "coin-exchange":
      return <CoinExchange {...props} task={task} />;
    case "receipt":
      return <Receipt {...props} task={task} />;
    case "flag-chain":
      return <FlagChain {...props} task={task}/>;
    case "attribute-sort":
      return <AttributeSort {...props} task={task} />;
    case "target-steps":
      return <TargetSteps {...props} task={task} />;
    case "geo-board":
      return <GeoBoard {...props} task={task} />;
    case "strip-story":
      return <StoryStrips {...props} task={task} />;
    case "comparison-story":
      return <ComparisonStory {...props} task={task} />;
    case "division-meaning":
      return <DivisionMeaning {...props} task={task} />;
    case "line-estimate":
      return <LineEstimate {...props} task={task} />;
    case "fold-lines":
      return <FoldLines {...props} task={task} />;
    case "draw-bag":
      return <DrawBag {...props} task={task} />;
    case "digit-swap":
      return <DigitSwap {...props} task={task} />;
    case "parcel-mass":
      return <ParcelMass {...props} task={task} />;
    case "equal-fence":
      return <EqualFence {...props} task={task} />;
    case "garden-fence":
      return <GardenFence {...props} task={task} />;
    case "wheel-orders":
      return <WheelOrders {...props} task={task} />;
    case "column-math":
      return <ColumnMath {...props} task={task}/>;
    case "product-steps":
      return <ProductSteps {...props} task={task}/>;
    case "written-steps":
      return <WrittenSteps {...props} task={task}/>;
    case "paper-punch":
      return <PaperPunch {...props} task={task}/>;
    case "fold-corner":
      return <FoldCorner {...props} task={task} />;
    case "pencil-orders":
      return <PencilOrders {...props} task={task} />;
    case "bound-words":
      return <BoundWords {...props} task={task}/>;
    case "open-votes":
      return <OpenVotes {...props} task={task} />;
    case "repack":
      return <Repack {...props} task={task} />;
    case "group-recipe":
      return <GroupRecipe {...props} task={task} />;
    case "pictogram":
      return <Pictogram {...props} task={task} />;
    case "month-loan":
      return <MonthLoan {...props} task={task}/>;
    case "weekly":
      return <Weekly {...props} task={task} />;
    case "balance":
      return <Balance {...props} task={task} />;
    case "remainders":
      return <Remainders {...props} task={task} />;
    case "clarify-story":
      return <ClarifyStory {...props} task={task} />;
    case "fact-family":
      return <FactFamily {...props} task={task} />;
    case "tower":
      return <Tower {...props} task={task} />;
    case "juice":
      return <Juice {...props} task={task} />;
    case "site-map":
      return <SiteMap {...props} task={task} />;
    case "two-ways":
      return <TwoWays {...props} task={task} />;
    case "way-table":
      return <WayTable {...props} task={task} />;
    case "parity-claim":
      return <ParityClaim {...props} task={task} />;
    case "morning-plan":
      return <MorningPlan {...props} task={task} />;
    case "chocolate-share":
      return <ChocolateShare {...props} task={task} />;
    case "question-cards":
      return <QuestionCards {...props} task={task}/>;
    case "number-detective":
      return <NumberDetective {...props} task={task} />;
    case "shop-list":
      return <ShopList {...props} task={task} />;
    case "write-question":
      return <WriteQuestion {...props} task={task} />;
    case "split-array":
      return <SplitArray {...props} task={task} />;
    case "estimate-rope":
      return <EstimateRope {...props} task={task} />;
    case "table-view":
      return <TableView {...props} task={task} />;
    case "wall-lab":
      return <WallLab {...props} task={task}/>;
    case "sum-packet":
      return <SumPacket {...props} task={task} />;
    case "tile-floor":
      return <TileFloor {...props} task={task} />;
    case "snack-pair":
      return <SnackPair {...props} task={task} />;
    case "class-survey":
      return <ClassSurvey {...props} task={task} />;
    case "kilometre-walk":
      return <KilometreWalk {...props} task={task}/>;
    case "shape-family":
      return <ShapeFamily {...props} task={task}/>;
    case "group-rates":
      return <GroupRates {...props} task={task}/>;
    case "tare-scale":
      return <TareScale {...props} task={task}/>;
    case "stopwatch":
      return <Stopwatch {...props} task={task}/>;
    case "weather-diary":
      return <WeatherDiary {...props} task={task}/>;
    case "rounded-report":
      return <RoundedReport {...props} task={task}/>;
    case "solid-stamps":
      return <SolidStamps {...props} task={task}/>;
    case "cross-table":
      return <CrossTable {...props} task={task}/>;
    case "number-words":
      return <NumberWords {...props} task={task}/>;
    case "bag-chances":
      return <BagChances {...props} task={task}/>;
    case "rod-measure":
      return <RodMeasure {...props} task={task}/>;
    case "glue-strips":
      return <GlueStrips {...props} task={task}/>;
    case "scale-map":
      return <ScaleMap {...props} task={task}/>;
    case "twice-more":
      return <TwiceOrMore {...props} task={task}/>;
    case "rest-packing":
      return <RestPacking {...props} task={task}/>;
    case "number-middle":
      return <NumberMiddle {...props} task={task}/>;
    case "share-bread":
      return <ShareBread {...props} task={task}/>;
    case "near-doubles":
      return <NearDoubles {...props} task={task}/>;
    case "shadow-build":
      return <ShadowBuild {...props} task={task}/>;
    case "queue-line":
      return <QueueLine {...props} task={task}/>;
    case "sum-gap":
      return <SumGap {...props} task={task}/>;
    case "count-trail":
      return <CountTrail {...props} task={task}/>;
    case "robot-pace":
      return <RobotPace {...props} task={task}/>;
    case "reverse-chain":
      return <ReverseChain {...props} task={task}/>;
    case "calibrate-scale":
      return <Calibration {...props} task={task}/>;
    case "chart-scales":
      return <ChartScales {...props} task={task}/>;
    case "connection":
      return <Connection {...props} task={task}/>;
    case "bus-table":
      return <BusTable {...props} task={task} />;
    case "hundred-window":
      return <HundredWindow {...props} task={task} />;
    case "length-strips":
      return <LengthStrips {...props} task={task} />;
    case "machine":
      return <MachineView {...props} task={task}/>;
    case "cube-model":
      return <CubeView {...props} task={task}/>;
    case "plausible":
      return <EstimateView {...props} task={task}/>;
    case "baskets":
      return <BasketView {...props} task={task}/>;
    case "calendar":
      return <CalendarView {...props} task={task}/>;
    case "grid-route":
      return <GridRoute {...props} task={task} />;
    case "digit-build":
      return <DigitBuildView {...props} task={task} />;
    case "number-pairs":
      return <PairView {...props} task={task} />;
    case "sequence-rule":
      return <RuleView {...props} task={task} />;
    case "two-step":
      return <TwoStepView {...props} task={task} />;
    case "story-math":
      return <StoryMathView {...props} task={task} />;
    case "ten-jump":
      return <JumpView {...props} task={task} />;
    case "exchange":
      return <ExchangeView {...props} task={task} />;
    case "turn-array":
      return <ArrayView {...props} task={task} />;
    case "choice":
      return <ChoiceView {...props} task={task} />;
    case "input":
      return <InputView {...props} task={task} />;
    case "tens-ones":
      return <TensOnesView {...props} task={task} />;
    case "number-line":
      return <NumberLineView {...props} task={task} />;
    case "wall":
      return <WallView {...props} task={task} />;
    case "compare":
      return <CompareView {...props} task={task} />;
    case "money-build":
      return <MoneyBuildView {...props} task={task} />;
    case "share":
      return <ShareView {...props} task={task} />;
    case "clock-set":
      return <ClockSetView {...props} task={task} />;
    case "mirror":
      return <MirrorView {...props} task={task} />;
    case "pattern":
      return <PatternView {...props} task={task} />;
    case "ruler":
      return <RulerView {...props} task={task} />;
    case "bar-build":
      return <BarBuildView {...props} task={task} />;
  }
}

const card = "rounded-[28px] bg-white shadow-[0_6px_0_#E4E0F5]";

function TwoStepView({ task, status, onAnswer }: FormatProps<Extract<Task, { format: "two-step" }>>) {
  const [step, setStep] = useState<"choose" | "first" | "last">("choose");
  const [value, setValue] = useState("");
  const locked = status !== "ask";
  const first = task.intermediate;
  if (step === "choose") return <div className="grid gap-3">
    <p className="text-center text-lg font-bold">Was musst du zuerst herausfinden?</p>
    {first.choices.map(choice => <Button key={choice} tone="white" className="h-auto min-h-16 py-3" disabled={locked} onClick={() => {
      if (choice === first.question) setStep("first");
      else onAnswer(false, task.hint, choice);
    }}>{choice}</Button>)}
  </div>;
  const intermediate = step === "first";
  function submit() {
    if (Number(value) !== (intermediate ? first.answer : task.answer)) {
      onAnswer(false, intermediate ? `Für die Zwischenfrage hilft dir diese Rechnung: ${first.calculation}.` :
        `Dein Zwischenergebnis stimmt. Rechne damit weiter: ${task.calculation}.`, intermediate ? "Zwischenergebnis "+value : value);
    } else if (intermediate) {
      setValue("");
      setStep("last");
    } else onAnswer(true,undefined,value);
  }
  return <div className="grid gap-4">
    <div className={`${card} grid gap-3 p-5 text-center`}>
      <p className="font-bold">{first.question}</p>
      {!intermediate && <p className="rounded-xl bg-grape/10 p-2">{first.calculation} = {first.answer} {task.unit}</p>}
      {!intermediate && <p className="font-bold">Beantworte jetzt die Frage aus der Geschichte.</p>}
      <output className="font-display text-3xl">{value || "?"} {task.unit}</output>
    </div>
    <NumPad value={value} onChange={setValue} disabled={locked} onOk={submit} />
  </div>;
}

function StoryMathView({ task, status, onAnswer }: FormatProps<Extract<Task, { format: "story-math" }>>) {
  const [calculation, setCalculation] = useState("");
  const [value, setValue] = useState("");
  const locked = status !== "ask";
  if (status==="right"||status==="reveal") return <div className={`${card} p-5 text-center`}>
    <p className="font-display text-xl">{status==="right"?"Dein Rechenweg":"So geht es"}</p>
    <p className="mt-2">{task.solution}</p>
  </div>;
  if (!calculation) return <div className="grid gap-3">
    <p className="text-center text-lg font-bold">Welche Rechnung passt zur Frage?</p>
    {task.options.map(option => <Button key={option} tone="white" disabled={locked} onClick={() => {
      if (option === task.calculation) setCalculation(option);
      else onAnswer(false, task.hint, option);
    }}>{option}</Button>)}
  </div>;
  return <div className="grid gap-4">
    <div className={`${card} p-5 text-center`}>
      <p className="text-lg font-semibold">Die Rechnung passt. Rechne aus.</p>
      <p className="mt-2 font-display text-3xl">{calculation} = <output>{value || "?"}</output></p>
      {task.unit && <p className="mt-2">{value || "?"} {task.unit}</p>}
    </div>
    <NumPad value={value} onChange={setValue} disabled={locked} onOk={() => onAnswer(Number(value) === task.answer,
      task.arithmeticHint ?? `Deine Rechnung passt. Prüfe noch einmal, wie viel ${calculation} ergibt.`, value)} />
  </div>;
}

function pickedColors(status: Status): { bg: string; shade: string; fg: string } {
  if (status === "right") return { bg: "#2BB673", shade: "#1E8F57", fg: "#fff" };
  if (status === "wrong" || status === "reveal") return { bg: "#FFB648", shade: "#E08E10", fg: "#fff" };
  return { bg: "#fff", shade: "#DCD6F5", fg: "#1F2347" };
}

// --- Antippen ---------------------------------------------------------------

function ChoiceView({ task, status, onAnswer }: FormatProps<ChoiceTask>) {
  const [picked, setPicked] = useState<string | null>(null);
  const long = task.options.some((o) => o.length > 4);
  return (
    <div className="flex flex-col gap-5">
      {task.visual && <VisualCard visual={task.visual} />}
      {task.term && <div className={`${card} flex min-h-[130px] items-center justify-center px-4 py-6 text-center font-display text-[clamp(2.4rem,11vw,3.8rem)] font-semibold leading-tight`}>{renderTerm(task.term)}</div>}
      <div className={`grid gap-4 ${task.options.length === 2 || long ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-2"}`}>
        {task.options.map((opt) => {
          const c = opt === picked ? pickedColors(status) : pickedColors("ask");
          const showRight = status === "reveal" && opt === task.answer;
          return (
            <button
              key={opt}
              disabled={status !== "ask"}
              onClick={() => {
                setPicked(opt);
                onAnswer(opt === task.answer, undefined, opt);
              }}
              className={`chunky rounded-[26px] font-display font-semibold ${long ? "h-[72px] text-2xl" : "h-[92px] text-[2.6rem]"}`}
              style={{ background: showRight ? "#2BB673" : c.bg, color: showRight ? "#fff" : c.fg, ["--shade" as string]: showRight ? "#1E8F57" : c.shade, ["--depth" as string]: "7px" }}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Setzt das „?" im Term farbig ab. */
function renderTerm(term: string, entry?: string) {
  const parts = term.split("?");
  if (parts.length === 1) return <span>{term}</span>;
  // Ein umschließendes span, sonst schluckt der Flex-Container die Leerzeichen um das „?".
  return (
    <span>
      {parts[0]}
      <span className={entry !== undefined ? "mx-1 inline-flex min-w-[1.6em] justify-center rounded-2xl border-4 border-grape px-2 text-grape" : "text-grape"}>{entry !== undefined ? entry || "\u00a0" : "?"}</span>
      {parts[1]}
    </span>
  );
}

// --- Eintippen --------------------------------------------------------------

function InputView({ task, status, onAnswer }: FormatProps<InputTask>) {
  const [entry, setEntry] = useState("");
  return (
    <div className="flex flex-col gap-5">
      {task.visual && <VisualCard visual={task.visual} />}
      <div className={`${card} flex min-h-[130px] flex-wrap items-center justify-center px-4 py-6 text-center font-display text-[clamp(2.2rem,10vw,3.6rem)] font-semibold leading-tight`}>{renderTerm(task.term, entry)}</div>
      <NumPad value={entry} onChange={setEntry} onOk={() => onAnswer(Number(entry) === task.answer, undefined, entry)} disabled={status !== "ask"} />
    </div>
  );
}

// --- Zehner und Einer legen -------------------------------------------------

function TensOnesView({ status, task, onAnswer }: FormatProps<TensOnesTask>) {
  const [tens, setTens] = useState(0);
  const [ones, setOnes] = useState(0);
  const locked = status !== "ask";
  return (
    <div className="flex flex-col gap-4">
      <div className={`${card} flex h-[250px] flex-col gap-2 p-4`}>
        <div className="flex flex-1 items-end gap-4">
          <div className="flex h-full flex-1 items-end gap-1.5">
            {Array.from({ length: tens }, (_, i) => (
              <button
                key={i}
                aria-label="Zehner wegnehmen"
                disabled={locked}
                onClick={() => setTens((t) => t - 1)}
                className="anim-pop h-[190px] w-[22px] rounded-md border-2 border-sky-dark"
                style={{ background: "repeating-linear-gradient(#4CC3FF 0 17px, #2A9FD9 17px 19px)" }}
              />
            ))}
          </div>
          <div className="flex w-[96px] flex-wrap-reverse content-start gap-1.5">
            {Array.from({ length: ones }, (_, i) => (
              <button key={i} aria-label="Einer wegnehmen" disabled={locked} onClick={() => setOnes((o) => o - 1)} className="anim-pop h-[26px] w-[26px] rounded-md border-2 border-coin-dark bg-coin" />
            ))}
          </div>
        </div>
        <div className="text-center font-display text-xl font-semibold text-ink-soft">
          {tens} Zehner · {ones} Einer
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Button tone="sky" size="md" disabled={locked || tens >= 9} onClick={() => setTens((t) => t + 1)}>
          + Zehner
        </Button>
        <Button tone="coin" size="md" disabled={locked || ones >= 9} onClick={() => setOnes((o) => o + 1)}>
          + Einer
        </Button>
      </div>
      <Button tone="grape" disabled={locked || tens + ones === 0} onClick={() => onAnswer(tens * 10 + ones === task.target, undefined, String(tens * 10 + ones))}>
        Prüfen
      </Button>
    </div>
  );
}

// --- Zahlenstrahl -----------------------------------------------------------

function NumberLineView({ task, status, onAnswer }: FormatProps<NumberLineTask>) {
  const [tapped, setTapped] = useState<number | null>(null);
  const ticks: number[] = [];
  for (let v = task.from; v <= task.to; v += task.step) ticks.push(v);
  const mark = status === "right" ? "#2BB673" : "#FFB648";
  // Strich-Spalten sind gleich breit; die Linie läuft von der Mitte der ersten
  // bis zur Mitte der letzten Spalte.
  const half = 50 / ticks.length;
  return (
    <div className={`${card} px-2 pb-3 pt-4`}>
      <div className="relative h-[150px]">
        <div className="absolute top-[66px] h-2 rounded bg-ink" style={{ left: `${half}%`, right: `${half}%` }} />
        <div className="absolute inset-0 flex">
          {ticks.map((v) => {
            const isLabel = task.labels.includes(v);
            const showTarget = status === "reveal" && v === task.target;
            const marked = tapped === v || showTarget;
            const color = showTarget ? "#2BB673" : mark;
            return (
              <button
                key={v}
                aria-label={isLabel ? `Strich bei ${v}` : `Strich ${(v - task.from) / task.step}`}
                disabled={status !== "ask"}
                onClick={() => {
                  setTapped(v);
                  onAnswer(v === task.target, undefined, String(v));
                }}
                className="relative h-full flex-1"
              >
                {marked && (
                  <span className="anim-pop absolute left-1/2 top-2 -translate-x-1/2 rounded-xl px-1.5 py-0.5 font-display text-base font-semibold text-white" style={{ background: color }}>
                    {v}
                  </span>
                )}
                <span className="absolute left-1/2 top-[56px] w-1 -translate-x-1/2 rounded bg-ink" style={{ height: isLabel ? 34 : 24 }} />
                {marked && <span className="absolute left-1/2 top-[58px] h-6 w-6 -translate-x-1/2 rounded-full border-[3px] border-white" style={{ background: color }} />}
                {isLabel && <span className="absolute left-1/2 top-[98px] -translate-x-1/2 font-display text-xl font-semibold">{v}</span>}
              </button>
            );
          })}
        </div>
      </div>
      <p className="text-center text-sm font-extrabold text-ink-soft">Tippe auf den richtigen Strich.</p>
    </div>
  );
}

// --- Zahlenmauer ------------------------------------------------------------

function WallView({ task, status, onAnswer }: FormatProps<WallTask>) {
  const [entry, setEntry] = useState("");
  const width = task.rows[task.rows.length - 1].length;
  const brick = width >= 3 ? "w-[96px]" : "w-[110px]";
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col items-center gap-1.5">
        {task.rows.map((row, r) => (
          <div key={r} className="flex gap-1.5">
            {row.map((n, c) =>
              n === null ? (
                <div key={c} className={`${brick} flex h-14 items-center justify-center rounded-xl border-4 border-grape bg-white font-display text-3xl font-semibold text-grape`}>
                  {entry || "?"}
                </div>
              ) : (
                <div key={c} className={`${brick} flex h-14 items-center justify-center rounded-xl border-[3px] border-[#FFB648] bg-[#FFE7B8] font-display text-3xl font-semibold`}>
                  {n}
                </div>
              ),
            )}
          </div>
        ))}
      </div>
      <NumPad value={entry} onChange={setEntry} onOk={() => onAnswer(Number(entry) === task.answer, undefined, entry)} disabled={status !== "ask"} />
    </div>
  );
}

// --- Vergleichen ------------------------------------------------------------

function CompareView({ task, status, onAnswer }: FormatProps<CompareTask>) {
  const [picked, setPicked] = useState<string | null>(null);
  const shown = status === "reveal" ? task.answer : picked;
  const c = pickedColors(status);
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-center gap-3">
        <div className={`${card} flex h-[110px] flex-1 items-center justify-center px-2 text-center font-display font-semibold leading-tight ${task.left.length > 7 ? "text-[clamp(1.2rem,5.5vw,1.9rem)]" : "text-[clamp(1.8rem,8vw,2.8rem)]"}`}>{task.left}</div>
        <div className="flex h-[76px] w-[76px] shrink-0 items-center justify-center rounded-full border-4 border-dashed border-grape font-display text-5xl font-semibold" style={{ background: shown ? c.bg : "transparent", color: shown ? c.fg : "#7B4DFF", borderStyle: shown ? "solid" : "dashed" }}>
          {shown ?? ""}
        </div>
        <div className={`${card} flex h-[110px] flex-1 items-center justify-center px-2 text-center font-display font-semibold leading-tight ${task.right.length > 7 ? "text-[clamp(1.2rem,5.5vw,1.9rem)]" : "text-[clamp(1.8rem,8vw,2.8rem)]"}`}>{task.right}</div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {(["<", "=", ">"] as const).map((sym) => (
          <button
            key={sym}
            disabled={status !== "ask"}
            onClick={() => {
              setPicked(sym);
              onAnswer(sym === task.answer, undefined, sym);
            }}
            className="chunky flex h-[96px] flex-col items-center justify-center rounded-[24px] bg-white font-display text-5xl font-semibold"
            style={{ ["--shade" as string]: "#DCD6F5", ["--depth" as string]: "7px" }}
          >
            {sym}
            <span className="font-sans text-xs font-extrabold text-ink-soft">{sym === "<" ? "kleiner" : sym === "=" ? "gleich" : "größer"}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// --- Bild über der Aufgabe -------------------------------------------------

function VisualCard({ visual }: { visual: Visual }) {
  if (visual.kind === "tally") {
    return (
      <div className={`${card} px-4 py-2`}>
        <TallyTable rows={visual.rows} />
      </div>
    );
  }
  if (visual.kind === "bars") {
    return (
      <div className={`${card} flex justify-center px-2 py-4`}>
        <BarChart rows={visual.rows} step={visual.step} max={visual.max} />
      </div>
    );
  }
  if (visual.kind === "shapes") {
    return (
      <div className={`${card} px-3 py-4`}>
        <ShapeGroup items={visual.items} scatter={visual.scatter} />
      </div>
    );
  }
  if (visual.kind === "ruler") {
    return (
      <div className={`${card} flex flex-col items-center px-2 py-4`}>
        <RulerItemArt item={visual.item} from={visual.from} to={visual.to} max={visual.max} width={RULER_W} />
        <RulerScale max={visual.max} width={RULER_W} />
      </div>
    );
  }
  if (visual.kind === "solid") {
    return (
      <div className={`${card} flex justify-center py-3`}>
        <SolidArt solid={visual.solid} size={150} />
      </div>
    );
  }
  if (visual.kind === "clock") {
    return (
      <div className={`${card} flex justify-center py-3`}>
        <ClockFace hour={visual.hour} minute={visual.minute} size={190} />
      </div>
    );
  }
  if (visual.kind === "dots") {
    const dot = Math.min(26, Math.floor(220 / Math.max(visual.rows, visual.cols)));
    return (
      <div className={`${card} flex justify-center px-3 py-4`}>
        <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${visual.cols}, ${dot}px)` }} aria-label={`${visual.rows} Reihen mit je ${visual.cols} Punkten`}>
          {Array.from({ length: visual.rows * visual.cols }, (_, i) => (
            <span key={i} className="rounded-full" style={{ width: dot, height: dot, background: Math.floor(i / visual.cols) % 2 ? "#FF5D9E" : "#7B4DFF" }} />
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className={`${card} px-3 py-4`}>
      <MoneyRow items={visual.items} size={visual.items.length > 6 ? 46 : 56} />
    </div>
  );
}

// --- Geld legen -------------------------------------------------------------

function MoneyBuildView({ task, status, onAnswer }: FormatProps<MoneyBuildTask>) {
  const [laid, setLaid] = useState<{ id: number; v: number }[]>([]);
  const [nextId, setNextId] = useState(0);
  const sum = laid.reduce((amount, coin) => amount + coin.v, 0);
  const locked = status !== "ask";
  const add = (v: number) => {
    if (locked || laid.length >= 20) return;
    sfx.coin();
    setLaid((l) => [...l, { id: nextId, v }]);
    setNextId((n) => n + 1);
  };
  return (
    <div className="flex flex-col gap-4">
      {task.purchase && <div className={`${card} grid grid-cols-2 gap-2 p-4 text-center`}>
        <div>Preis <strong className="block text-2xl">{fmtMoney(task.purchase.price)}</strong></div>
        <div>Bezahlt <strong className="block text-2xl">{fmtMoney(task.purchase.paid)}</strong></div>
        <p aria-live="polite" className="col-span-2 rounded-xl bg-grape/10 p-2">
          Preis + deine Münzen = {fmtMoney(task.purchase.price + sum)}
        </p>
      </div>}
      <div className={`${card} flex min-h-[170px] flex-wrap content-center items-center justify-center gap-2 p-4`}>
        {laid.length === 0 && <span className="font-extrabold text-ink-soft">{task.minimumCoins ? "Wähle deine Münzen aus." : "Tippe unten auf Münzen und Scheine."}</span>}
        {laid.map((p) => (
          <button key={p.id} disabled={locked} onClick={() => setLaid((l) => l.filter((x) => x.id !== p.id))} aria-label="wieder wegnehmen" className="anim-pop">
            <MoneyPiece value={p.v} size={48} />
          </button>
        ))}
      </div>
      {task.minimumCoins && <p aria-live="polite" className="text-center font-bold">{fmtMoney(sum)} · {laid.length} {laid.length === 1 ? "Münze" : "Münzen"}</p>}
      <div className="flex flex-wrap items-center justify-center gap-2 rounded-[24px] bg-white/60 p-3">
        {[...task.pieces].sort((a, b) => b - a).map((v) => (
          <button key={v} disabled={locked} onClick={() => add(v)} className="chunky rounded-2xl bg-white p-1.5" style={{ ["--shade" as string]: "#DCD6F5", ["--depth" as string]: "4px" }}>
            <MoneyPiece value={v} size={50} />
          </button>
        ))}
      </div>
      <Button tone="grape" disabled={locked || laid.length === 0} onClick={() => {
        const hint = task.purchase ? `Preis und Münzen ergeben ${fmtMoney(task.purchase.price + sum)}. Bezahlt wurde mit ${fmtMoney(task.purchase.paid)}. ${sum > task.target ? "Nimm Geld zurück." : "Lege noch Geld dazu."}` : undefined;
        const tooMany = task.minimumCoins !== undefined && laid.length > task.minimumCoins;
        if (sum === task.target && tooMany) {
          const [largest] = breakDown(task.target, task.pieces);
          const rest = task.target - largest;
          onAnswer(false, rest === 0 ? `Der Betrag stimmt. Du kannst alle Münzen durch eine Münze zu ${fmtMoney(largest)} ersetzen.` :
            `Der Betrag stimmt. Lege neu: Beginne mit ${fmtMoney(largest)} und ergänze noch ${fmtMoney(rest)}.`);
        } else {
          onAnswer(sum === task.target, hint, sum+" ct");
        }
      }}>
        Prüfen
      </Button>
    </div>
  );
}

// --- Verteilen auf Teller ----------------------------------------------------

function ShareView({ task, status, onAnswer }: FormatProps<ShareTask>) {
  const [onPlate, setOnPlate] = useState<number[]>(() => Array.from({ length: task.plates }, () => 0));
  const [countRest, setCountRest] = useState(false);
  const [entry, setEntry] = useState("");
  const locked = status !== "ask";
  const pile = task.total - onPlate.reduce((a, b) => a + b, 0);
  const put = (i: number) => {
    if (locked || pile === 0) return;
    sfx.pop();
    setOnPlate((p) => p.map((n, j) => (j === i ? n + 1 : n)));
  };
  const takeBack = (i: number) => {
    if (locked || onPlate[i] === 0) return;
    sfx.tap();
    setOnPlate((p) => p.map((n, j) => (j === i ? n - 1 : n)));
  };
  const round = () => {
    if (locked || pile < task.plates) return;
    sfx.pop();
    setOnPlate((p) => p.map((n) => n + 1));
  };
  return (
    <div className="flex flex-col gap-3">
      <div role="group" aria-label={`Vorrat: ${pile} Stück`} className={`${card} flex min-h-[92px] flex-wrap content-center items-center justify-center gap-1 p-3`}>
        {pile === 0 ? (
          <span className="font-extrabold text-ink-soft">Alles verteilt!</span>
        ) : (
          Array.from({ length: pile }, (_, i) => (
            <span key={i} className="anim-pop">
              <TreatIcon item={task.item} size={30} />
            </span>
          ))
        )}
      </div>
      <div className="flex flex-wrap items-end justify-center gap-2.5">
        {onPlate.map((n, i) => (
          <div key={i} className="flex w-[104px] flex-col items-center">
            <button
              aria-label={`Teller ${i + 1}: ${n}`}
              disabled={locked || countRest}
              onClick={() => put(i)}
              className="chunky flex min-h-[86px] w-full flex-wrap content-end items-end justify-center gap-0.5 rounded-[22px] bg-white/70 px-1.5 pb-1 pt-2"
              style={{ ["--shade" as string]: "#E4D3C0", ["--depth" as string]: "4px" }}
            >
              {Array.from({ length: n }, (_, k) => (
                <span key={k} className="anim-pop">
                  <TreatIcon item={task.item} size={24} />
                </span>
              ))}
              <PlateArt width={92} />
            </button>
            <div className="mt-1.5 flex items-center gap-2">
              <button
                aria-label={`Von Teller ${i + 1} zurücklegen`}
                disabled={locked || countRest || n === 0}
                onClick={() => takeBack(i)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white font-display text-xl font-semibold leading-none text-ink-soft shadow-[0_3px_0_#E4D3C0] disabled:opacity-30"
              >
                −
              </button>
              <span className="w-6 text-center font-display text-lg font-semibold text-ink-soft">{n}</span>
            </div>
          </div>
        ))}
      </div>
      {countRest ? <div className="grid gap-3">
        <p className="text-center font-bold">Wie viele Kekse bleiben übrig? <output>{entry || "?"}</output></p>
        <NumPad value={entry} onChange={setEntry} disabled={locked} onOk={() => onAnswer(Number(entry) === pile, "Zähle die Kekse, die oben noch auf einen Teller warten.")}/>
      </div> : <div className="grid grid-cols-2 gap-2.5">
        <Button tone="sky" disabled={locked || pile < task.plates} onClick={round}>
          Reihum
        </Button>
        <Button tone="grape" disabled={locked || (task.withRemainder ? pile === task.total : pile > 0)} onClick={() => {
          const equal = onPlate.every(n => n === onPlate[0]);
          if (!task.withRemainder) return onAnswer(equal);
          if (!equal) return onAnswer(false, "Vergleiche die Teller. Auf jedem sollen gleich viele Kekse liegen.");
          if (pile >= task.plates) return onAnswer(false, "Es reicht noch für eine weitere ganze Runde.");
          setCountRest(true);
        }}>
          Prüfen
        </Button>
      </div>}
    </div>
  );
}

// --- Uhr stellen --------------------------------------------------------------

function ClockSetView(props: FormatProps<ClockSetTask>) {
  const { trip } = props.task;
  if (trip) return <TripClock {...props} trip={trip} />;
  return <SetHands {...props} />;
}

function TripClock({ task, trip, status, onAnswer }: FormatProps<ClockSetTask> & { trip: NonNullable<ClockSetTask["trip"]> }) {
  const [elapsed, setElapsed] = useState(0);
  const current = trip.startHour * 60 + trip.startMinute + elapsed;
  const hour = Math.floor(current / 60) % 12 || 12;
  const minute = current % 60;
  const locked = status !== "ask";
  return <div className="grid gap-4">
    <div className={`${card} grid justify-items-center gap-2 p-4`}>
      <ClockFace hour={hour} minute={minute} size={200} />
      <p aria-live="polite" className="font-display text-2xl">{hour}:{String(minute).padStart(2, "0")} Uhr</p>
    </div>
    <div className="flex justify-center gap-3">
      <Button size="md" tone="white" disabled={locked || elapsed === 0} onClick={() => setElapsed(elapsed - task.step)}>− {task.step} min</Button>
      <Button size="md" tone="sky" disabled={locked || elapsed >= 120} onClick={() => setElapsed(elapsed + task.step)}>+ {task.step} min</Button>
    </div>
    <Button disabled={locked || elapsed === 0} onClick={() => onAnswer(elapsed === trip.duration,
      `Du bist ${elapsed} Minuten weitergefahren. Die Fahrt dauert ${trip.duration} Minuten. Stelle die Uhr ein Stück ${elapsed < trip.duration ? "vor" : "zurück"}.`)}>Ankunft prüfen</Button>
  </div>;
}

function SetHands({ task, status, onAnswer }: FormatProps<ClockSetTask>) {
  const [hour, setHour] = useState(12);
  const [minute, setMinute] = useState(0);
  const locked = status !== "ask";
  const moveHour = (d: number) => {
    if (locked) return;
    sfx.tap();
    setHour((h) => ((h - 1 + d + 12) % 12) + 1);
  };
  const moveMinute = (d: number) => {
    if (locked) return;
    sfx.tap();
    setMinute((m) => (m + d * task.step + 60) % 60);
  };
  const row = (label: string, color: string, onMinus: () => void, onPlus: () => void, disabled = false) => (
    <div className="flex items-center gap-3 rounded-[22px] bg-white/70 p-2">
      <span className="h-3 w-10 shrink-0 rounded-full" style={{ background: color }} aria-hidden="true" />
      <span className="flex-1 font-extrabold text-ink">{label}</span>
      {[
        ["−", onMinus, "zurück"],
        ["+", onPlus, "vor"],
      ].map(([sym, fn, name]) => (
        <button
          key={sym as string}
          aria-label={`${label} ${name}`}
          disabled={locked || disabled}
          onClick={fn as () => void}
          className="chunky flex h-12 w-12 items-center justify-center rounded-2xl font-display text-3xl font-semibold text-white disabled:opacity-40"
          style={{ background: color, ["--shade" as string]: "#1F234755", ["--depth" as string]: "4px" }}
        >
          {sym as string}
        </button>
      ))}
    </div>
  );
  return (
    <div className="flex flex-col gap-3">
      <div className={`${card} flex justify-center py-3`}>
        <ClockFace hour={hour} minute={minute} size={200} />
      </div>
      {row("Kurzer Zeiger", HOUR_COLOR, () => moveHour(-1), () => moveHour(1))}
      {row("Langer Zeiger", MINUTE_COLOR, () => moveMinute(-1), () => moveMinute(1), task.step === 60)}
      <Button tone="grape" disabled={locked} onClick={() => onAnswer(hour === task.hour && minute === task.minute, undefined, hour+":"+String(minute).padStart(2,"0"))}>
        Prüfen
      </Button>
    </div>
  );
}

// --- Spiegeln im Gitter -------------------------------------------------------

function MirrorView({ task, status, onAnswer }: FormatProps<MirrorTask>) {
  const [picked, setPicked] = useState<Set<string>>(() => new Set());
  const locked = status !== "ask";
  const cols = task.half * 2;
  const horizontal = task.axis === "horizontal";
  const displayCols = horizontal ? task.rows : cols;
  const left = new Set(task.cells.map(([r, c]) => `${r},${c}`));
  const target = new Set(task.cells.map(([r, c]) => `${r},${cols - 1 - c}`));
  const cell = Math.min(44, Math.floor(300 / displayCols));
  const toggle = (key: string) => {
    if (locked) return;
    sfx.tap();
    setPicked((p) => {
      const next = new Set(p);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };
  const check = () => onAnswer(picked.size === target.size && [...target].every((k) => picked.has(k)));
  return (
    <div className="flex flex-col gap-4">
      <div className={`${card} flex justify-center p-4`}>
        <div className="relative grid" style={{ gridTemplateColumns: `repeat(${displayCols}, ${cell}px)` }}>
          {Array.from({ length: task.rows * cols }, (_, i) => {
            const displayRow = Math.floor(i / displayCols);
            const displayCol = i % displayCols;
            const r = horizontal ? displayCol : displayRow;
            const c = horizontal ? displayRow : displayCol;
            const key = `${r},${c}`;
            const isLeft = c < task.half;
            const filled = isLeft ? left.has(key) : picked.has(key);
            const showMiss = !isLeft && status === "reveal" && target.has(key) && !picked.has(key);
            return (
              <button
                key={key}
                disabled={isLeft || locked}
                aria-pressed={isLeft ? undefined : filled}
                aria-label={isLeft ? undefined : `Kästchen Reihe ${displayRow + 1 - (horizontal ? task.half : 0)}, Spalte ${displayCol + 1 - (horizontal ? 0 : task.half)}`}
                onClick={() => toggle(key)}
                className="border border-[#C9D3E3]"
                style={{ width: cell, height: cell, background: filled ? task.color : showMiss ? `${task.color}55` : isLeft ? "#F4F1FF" : "#fff" }}
              />
            );
          })}
          <div className={`pointer-events-none absolute rounded-full bg-grape ${horizontal ? "inset-x-[-6px] h-1" : "inset-y-[-6px] w-1"}`}
            style={horizontal ? { top: task.half * cell - 2 } : { left: task.half * cell - 2 }} aria-hidden="true" />
        </div>
      </div>
      <Button tone="grape" disabled={locked || picked.size === 0} onClick={check}>
        Prüfen
      </Button>
    </div>
  );
}

// --- Muster fortsetzen ----------------------------------------------------------

function PatternView({ task, status, onAnswer }: FormatProps<PatternTask>) {
  const [picked, setPicked] = useState<number | null>(null);
  const locked = status !== "ask";
  const shown = status === "right" || status === "reveal" ? task.options[task.answer] : null;
  return (
    <div className="flex flex-col gap-4">
      <div className={`${card} flex flex-wrap items-center justify-center gap-1.5 px-3 py-5`}>
        {task.items.map((it, i) => (
          <ShapeIcon key={i} shape={it.shape} color={it.color} size={38} />
        ))}
        <span className={`flex h-[46px] w-[46px] items-center justify-center rounded-xl border-4 border-dashed ${shown ? "border-leaf" : "border-grape"}`}>
          {shown ? <ShapeIcon shape={shown.shape} color={shown.color} size={34} /> : <span className="font-display text-2xl font-semibold text-grape">?</span>}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {task.options.map((o, i) => {
          const isPicked = picked === i;
          const c = isPicked ? pickedColors(status) : pickedColors("ask");
          return (
            <button
              key={i}
              disabled={locked}
              aria-label={`Antwort ${i + 1}`}
              onClick={() => {
                setPicked(i);
                onAnswer(i === task.answer, undefined, "Bild "+(i+1));
              }}
              className="chunky flex h-20 items-center justify-center rounded-[22px]"
              style={{ background: c.bg, ["--shade" as string]: c.shade }}
            >
              <ShapeIcon shape={o.shape} color={o.color} size={50} />
            </button>
          );
        })}
      </div>
    </div>
  );
}

// --- Linie am Lineal zeichnen -----------------------------------------------

const RULER_W = 320;

function RulerView({ task, status, onAnswer }: FormatProps<RulerTask>) {
  const [end, setEnd] = useState<number | null>(null);
  const locked = status !== "ask";
  const u = cmWidth(RULER_W, task.max);
  const start = task.start ?? 0;
  const shown = status === "reveal" ? task.target : end;
  return (
    <div className="flex flex-col gap-4">
      <div className={`${card} flex flex-col items-center px-2 py-4`}>
        <svg viewBox={`0 0 ${RULER_W} 24`} width={RULER_W} height={24} aria-hidden="true" className="block">
          {shown !== null && <line x1={RULER_PAD + start * u} x2={RULER_PAD + shown * u} y1={12} y2={12} stroke={status === "reveal" ? "#FFB648" : "#7B4DFF"} strokeWidth="6" strokeLinecap="round" />}
          <circle cx={RULER_PAD + start * u} cy={12} r={5} fill="#7B4DFF" />
        </svg>
        <div className="relative" style={{ width: RULER_W }}>
          <RulerScale max={task.max} width={RULER_W} />
          <div className="absolute inset-0 flex" style={{ paddingLeft: RULER_PAD - u / 2 }}>
            {Array.from({ length: task.max }, (_, i) => i + 1).map((cm) => (
              <button
                key={cm}
                aria-label={`${cm} Zentimeter`}
                disabled={locked}
                onClick={() => {
                  sfx.tap();
                  setEnd(cm);
                }}
                className="h-full"
                style={{ width: u, marginLeft: cm === 1 ? u : 0 }}
              />
            ))}
          </div>
        </div>
        <div className="mt-2 font-display text-lg font-semibold text-ink-soft">{shown === null ? "Tippe auf das Lineal" : start ? `Von ${start} bis ${shown} cm` : `${shown} cm`}</div>
      </div>
      <Button tone="grape" disabled={locked || end === null} onClick={() => onAnswer(end === task.target, undefined, String(end))}>
        Prüfen
      </Button>
    </div>
  );
}

// --- Säulendiagramm zeichnen ------------------------------------------------

function BarBuildView({ task, status, onAnswer }: FormatProps<BarBuildTask>) {
  const [heights, setHeights] = useState<number[]>(() => task.initialHeights ?? task.rows.map(() => 0));
  const locked = status !== "ask";
  return (
    <div className="flex flex-col gap-4">
      <div className={`${card} px-4 py-2`}>
        <TallyTable rows={task.rows} />
      </div>
      <div className={`${card} flex flex-col items-center px-2 py-4`}>
        <BarChart
          rows={task.rows}
          step={task.step}
          max={task.max}
          heights={heights}
          ghost={status === "reveal"}
          disabled={locked}
          onSet={(col, value) => {
            sfx.tap();
            setHeights((h) => h.map((x, i) => (i === col ? value : x)));
          }}
        />
        {task.step > 1 && <div className="mt-2 text-sm font-extrabold text-ink-soft">Ein Kästchen = {task.step}</div>}
      </div>
      <Button tone="grape" disabled={locked || heights.some((v) => v === 0)} onClick={() => onAnswer(heights.every((v, i) => v === task.rows[i].value))}>
        Prüfen
      </Button>
    </div>
  );
}
