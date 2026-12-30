import { stairProgram } from "./stairProgram";
import { fairWheel } from "./fairWheel";
import { libraryDuty } from "./libraryDuty";
import { coveredCounters } from "./coveredCounters";
import { boxOrder } from "./boxOrder";
import { cubeNet } from "./cubeNet";
import { rollCube } from "./rollCube";
import { dotWays } from "./dotWays";
import { fractionBands } from "./fractionBands";
import { portionCompare } from "./portionCompare";
import { growingFigure } from "./growingFigure";
import { patternRibbon } from "./patternRibbon";
import { flagChain } from "./flagChain";
import { attributeSort } from "./attributeSort";
import { practiceLevel, updateMastery, type PracticeChallenge } from "./adaptive";
import { baskets, calendar, cubeModel, machine } from "./discovery";
import { numberPairs } from "./numberPuzzles";
import { hundredWindow } from "./hundredWindow";
import { kilometreWalk } from "./kilometreWalk";
import { shapeFamily } from "./shapeFamily";
import { groupRates } from "./groupRates";
import { tareScale } from "./tareScale";
import { stopwatch } from "./stopwatch";
import { weatherDiary } from "./weatherDiary";
import { roundedReport } from "./roundedReport";
import { solidStamps } from "./solidStamps";
import { crossTable } from "./crossTable";
import { numberWords } from "./numberWords";
import { bagChances } from "./bagChances";
import { rodMeasure } from "./rodMeasure";
import { glueStrips } from "./glueStrips";
import { scaleMap } from "./scaleMap";
import { twiceOrMore } from "./twiceOrMore";
import { restPacking } from "./restPacking";
import { numberMiddle } from "./numberMiddle";
import { shareBread } from "./shareBread";
import { nearDoubles } from "./nearDoubles";
import { shadowBuild } from "./shadowBuild";
import { queueLine } from "./queueLine";
import { sumGap } from "./sumGap";
import { countTrail } from "./countTrail";
import { robotPace } from "./robotPace";
import { reverseChain } from "./reverseChain";
import { columnMath } from "./columnMath";
import { calibrateScale } from "./calibrateScale";
import { chartScales } from "./chartScales";
import { connection } from "./connection";
import { busTable } from "./busTable";
import { classSurvey, writeQuestion } from "./skillsDetektiv";
import { exchange } from "./exchange";
import { receipt } from "./receipt";
import { shopList } from "./shopList";
import { questionCards } from "./questionCards";
import { numberDetective } from "./numberDetective";
import { chocolate } from "./chocolate";
import { sharedTime } from "./sharedTime";
import { morningPlan } from "./morningPlan";
import { parityClaim } from "./parityClaim";
import { wayTable } from "./wayTable";
import { twoWays } from "./twoWays";
import { siteMap } from "./siteMap";
import { juice } from "./juice";
import { tower } from "./tower";
import { factFamily } from "./factFamily";
import { clarifyStory } from "./clarifyStory";
import { remainders } from "./remainders";
import { balance } from "./balance";
import { monthLoan } from "./monthLoan";
import { weekly } from "./weekly";
import { symbolCode } from "./symbolCode";
import { freshLabMaterial, materialHash } from "./freshLabMaterial";
import { targetSteps } from "./targetSteps";
import { paperPunch } from "./paperPunch";
import { foldCorner } from "./foldCorner";
import { geoBoard } from "./geoBoard";
import { storyStrips } from "./storyStrips";
import { lineEstimate } from "./lineEstimate";
import { foldLines } from "./foldLines";
import { drawBag } from "./drawBag";
import { digitSwap } from "./digitSwap";
import { parcelMass } from "./parcelMass";
import { equalFence } from "./equalFence";
import { gardenFence } from "./gardenFence";
import { wheelOrders } from "./wheelOrders";
import { repack } from "./repack";
import { groupRecipe } from "./groupRecipe";
import { pencilOrders } from "./pencilOrders";
import { boundWords } from "./boundWords";
import { openVotes } from "./openVotes";
import { pictogram } from "./pictogram";
import { tileFloor } from "./tileFloor";
import { tableView } from "./tableView";
import { estimateRope } from "./estimateRope";
import { splitArray } from "./splitArray";
import { wallLab } from "./wallLab";
import { sumPacket } from "./sumPacket";
import { uid } from "./random";
import type { LabTopic } from "./schoolSelection";
export type { LabTopic } from "./schoolSelection";
import { getSkill } from "./skills";
import { activeProfileId, LOG_MAX, masteryOf, readSave, update } from "./state";
import { addRetry, taskDetails } from "./answerDetails";
import type { Level, Task, TaskDraft } from "./types";

export const LAB_COUNT = 5;
type Topic = { title: string; prompt: string; skillId: string; generate: (level: Level) => TaskDraft };
export const LAB_TOPICS = {
  questions: { title: "Fragenwerkstatt", prompt: "Baue deine Frage und löse sie.", skillId: "sachaufgaben", generate: writeQuestion },
  split: { title: "Mal-Feld zerlegen", prompt: "Teile ein großes Punktefeld in zwei kleine.", skillId: "malZerlegen", generate: splitArray },
  rope: { title: "Schätzlabor", prompt: "Schätze eine Schnur und miss nach.", skillId: "schaetzungPruefen", generate: estimateRope },
  viewpoint: { title: "Wer sieht was?", prompt: "Schau von verschiedenen Seiten auf den Tisch.", skillId: "standpunkte", generate: tableView },
  wallLab: {title:"Mauer-Forscher",prompt:"Ändere einen Grundstein. Was passiert in der mittleren Reihe und an der Spitze?",skillId:"mauerAendern",generate:wallLab},
  packets: { title: "Päckchen erforschen", prompt: "Verändere Zahlen und sage die Wirkung voraus.", skillId: "rechenpaeckchen", generate: sumPacket },
  tiles: { title: "Fliesenatelier", prompt: "Drehe die Steine und fülle die Fläche.", skillId: "flaechenLegen", generate: tileFloor },
  survey: { title: "Klassenumfrage", prompt: "Sortiere Stimmen und lies die Strichliste.", skillId: "strichliste", generate: classSurvey },
  walk: {title:"Wandern mit Kilometerpfosten",prompt:"Lies Kilometerpfosten und finde das fehlende Stück einer Umleitung.",skillId:"wanderStrecken",generate:kilometreWalk},
  shapeFamily: {title:"Gehört das Quadrat zur Rechteck-Familie?",prompt:"Prüfe Ecken und Seiten. Finde ein Rechteck, das kein Quadrat ist.",skillId:"viereckFamilien",generate:shapeFamily},
  groupRates: {title:"Was kostet der Gruppenkurs?",prompt:"Vergleiche zwei Angebote. Was ändert sich, wenn ein paar Kinder hinzukommen oder fehlen?",skillId:"gruppenTarife",generate:groupRates},
  tareScale: {title:"Die Tarataste der Küchenwaage",prompt:"Wiege deine Zutaten mit oder ohne Tara ab und vergleiche sie mit einer zweiten Portion.",skillId:"taraWiegen",generate:tareScale},
  stopwatch: {title:"Die Stoppuhr-Werkstatt",prompt:"Lies die Laufzettel zweier Staffeln. Wer lief die zweite Strecke schneller?",skillId:"stoppzeiten",generate:stopwatch},
  weatherDiary: {title:"Unser Wettertagebuch",prompt:"Vergleiche die Tage im Schulgarten und stelle eine fehlende Temperatur ein.",skillId:"wetterdaten",generate:weatherDiary},
  roundReport: {title:"Was verrät eine gerundete Zahl?",prompt:"Runde zwei Tageszahlen für einen Überschlag. Finde die kleinste und größte Anzahl zu einer neuen Meldung.",skillId:"rundenDeuten",generate:roundedReport},
  stamps: {title:"Die Körper-Stempelwerkstatt",prompt:"Stemple mit verschiedenen Seiten. Welche Körper passen zu den Abdrücken?",skillId:"koerperAbdruck",generate:solidStamps},
  crossTable: {title:"Die Lücken in der AG-Liste",prompt:"Wähle passende Zeilen oder Spalten. Ergänze die AG-Wünsche und plane Plätze für zwei Gruppen.",skillId:"kreuztabellen",generate:crossTable},
  numberWords: {title:"Zahlwörter legen und lesen",prompt:"Lies ein langes Zahlwort in die Stellentafel. Lege zum neuen Material das passende Wort.",skillId:"zahlwoerter",generate:numberWords},
  bagChances: {title:"In welchem Beutel ziehst du eher einen Stern?",prompt:"Lege vollständige Beutelbilder dazu, vergleiche gleich große Mengen und prüfe einen Tausch.",skillId:"chancenVergleichen",generate:bagChances},
  rodMeasure: {title:"Mit eigenen Einheiten messen",prompt:"Miss dieselbe Kante mit kurzen und langen Stäben und repariere eine Messung.",skillId:"messstaebe",generate:rodMeasure},
  glueStrips: {title:"Papierstreifen kleben",prompt:"Wähle die Klebestellen, markiere doppelte Zentimeter und ergänze die Länge für einen neuen Streifen.",skillId:"klebestrecken",generate:glueStrips},
  scaleMap: {title:"Der Gartenweg auf zwei Plänen",prompt:"Setze Baum und Teich am neuen Raster. Plane eine Bank im richtigen Abstand und bestimme die echte Weglänge.",skillId:"planSkala",generate:scaleMap},
  twiceMore: {title:"Zwei mehr oder doppelt so viele?",prompt:"Baue zwei verschiedene Mengen. Prüfe am neuen Bild, ob einer, beide oder keiner der Sätze stimmt.",skillId:"vergleichMengen",generate:twiceOrMore},
  restPacking: {title:"Passt noch eine volle Tüte?",prompt:"Packe mehrere Tüten auf einmal und prüfe den neuen Lieferschein auf Gesamtzahl und Rest.",skillId:"restPruefen",generate:restPacking},
  middle: {title:"Die Mitte zwischen zwei Zahlen",prompt:"Gehe von beiden Toren gleich weit. Finde beim neuen Weg das fehlende Tor zur angegebenen Mitte.",skillId:"zahlenMitte",generate:numberMiddle},
  bread: {title:"Fladenbrote gerecht verteilen",prompt:"Schneide und verteile ganze, halbe und viertel Brote. Rechne den Vorrat für zusätzliche Gäste aus.",skillId:"brotAnteile",generate:shareBread},
  nearDoubles: {title:"Fast verdoppeln",prompt:"Wähle die kleinere oder die größere Verdopplung. Gleiche dein Material aus und probiere die andere Richtung.",skillId:"fastVerdoppeln",generate:nearDoubles},
  shadowBuild: {title:"Zwei Schatten, zwei Bauten",prompt:"Baue zwei verschiedene Würfelgebäude zu denselben Ansichten.",skillId:"schattenBauen",generate:shadowBuild},
  queue: {title:"Wer steht wo in der Fotoreihe?",prompt:"Finde einen Platz vom Stern aus und untersuche deine veränderte Fotoreihe.",skillId:"ordnungszahlen",generate:queueLine},
  sumGap: {title:"Das Rätsel der zwei Umschläge",prompt:"Verteile Sammelkarten mit zwei Hinweisen und verfolge ein Geschenk.",skillId:"summeAbstand",generate:sumGap},
  countTrail: {title:"Ist jedes Plättchen gezählt?",prompt:"Ordne verstreute Plättchen zu Gruppen und prüfe eine fremde Zählspur.",skillId:"zaehlweg",generate:countTrail},
  robotPace: {title:"Wann holt der Bodenroboter auf?",prompt:"Fahre beide Roboter bei jedem Signal weiter und untersuche einen neuen Vorsprung.",skillId:"gleichschritt",generate:robotPace},
  reverseChain: {title:"Rechenketten rückwärts",prompt:"Mache die Maschinen rückgängig und finde die Startzahl.",skillId:"kettenUmkehren",generate:reverseChain},
  columnAdd: {title:"Stellenwerkstatt: schriftlich addieren",prompt:"Ordne die Ziffern und bündle in jeder Spalte.",skillId:"spaltenPlus",generate:level=>columnMath(level,false)},
  columnSubtract: {title:"Stellenwerkstatt: schriftlich subtrahieren",prompt:"Tausche bei Bedarf einen Hunderter oder Zehner und rechne spaltenweise.",skillId:"spaltenMinus",generate:level=>columnMath(level,true)},
  calibration: {title:"Die Messskala reparieren",prompt:"Bestimme den Wert einer Lücke und stelle den Zeiger ein.",skillId:"skalaKalibrieren",generate:calibrateScale},
  chartScales: {title:"Zwei Diagramme, zwei Skalen",prompt:"Lies zwei Säulen und zeichne sie auf derselben Skala.",skillId:"diagrammSkalen",generate:chartScales},
  connection: { title:"Schaffe ich den Anschluss?", prompt:"Plane Zug und Bus und prüfe deinen Anschluss bei Verspätung.", skillId:"anschlussPlanen", generate:connection },
  bus: { title: "Busfahrplan", prompt: "Lies ab, wie lange du fährst.", skillId: "zeitspanne", generate: busTable },
  window: { title: "Zahlenfenster", prompt: "Ergänze die Hundertertafel.", skillId: "nachbarn", generate: hundredWindow },
  questionCards: {title:"Meine Ja-Nein-Frage",prompt:"Baue eigene Fragen, zähle die Ja-Karten und finde die verdeckte Zahl.",skillId:"fragenStellen",generate:questionCards},
  detective: { title: "Zahlendetektiv", prompt: "Nutze Hinweise und begründe deinen Fund.", skillId: "zahlHinweise", generate: numberDetective },
  chocolate: { title: "Gerecht geteilt", prompt: "Teile Schokolade in Hälften und Viertel.", skillId: "anteile", generate: chocolate },
  sharedTime: { title: "Wann haben wir beide Zeit?", prompt: "Vergleiche zwei Pläne und vereinbare einen Lesetermin.", skillId: "gemeinsameZeit", generate: sharedTime },
  morning: { title: "Plane deinen Vormittag", prompt: "Ordne Tätigkeiten um einen festen Termin an.", skillId: "zeitPlanen", generate: morningPlan },
  claims: { title: "Stimmt das immer?", prompt: "Prüfe Zahlenaussagen mit Plättchenpaaren.", skillId: "zahlAussagen", generate: parityClaim },
  ways: { title: "Wege-Tabelle", prompt: "Finde alle Wege über die Bibliothek zum Park.", skillId: "kombinatorik", generate: wayTable },
  methods: { title: "Zwei Rechenwege", prompt: "Rechne schrittweise oder mit einer runden Hilfsaufgabe.", skillId: "rechenwege", generate: twoWays },
  map: { title: "Lageplan lesen", prompt: "Finde Orte mit Legende und Koordinaten.", skillId: "lageplan", generate: siteMap },
  juice: { title: "Saftstation", prompt: "Fülle ganze und halbe Liter ab und gieße den Saft um.", skillId: "fuellmengen", generate: juice },
  tower: { title: "Aussichtsturm umbauen", prompt: "Baue nach Auftrag und lege die Seitenansicht.", skillId: "umbauplan", generate: tower },
  family: { title: "Rechenfamilien", prompt: "Baue aus zwei Teilen und einem Ganzen Plus- und Minusrechnungen.", skillId: "rechenfamilien", generate: factFamily },
  clarify: { title: "Was muss ich noch wissen?", prompt: "Stelle Rückfragen und löse die Sachaufgabe.", skillId: "sachfragenKlaeren", generate: clarifyStory },
  rest: { title: "Was machen wir mit dem Rest?", prompt: "Bilde Gruppen und entscheide, wie der Rest zählt.", skillId: "restDeuten", generate: remainders },
  balance: { title: "Rechenwaage", prompt: "Gleiche Zahlenwerte aus und ändere beide Seiten.", skillId: "gleichheit", generate: balance },
  monthLoan: {title:"Das Buch über den Monatswechsel",prompt:"Wähle deinen Abholtag, zähle Nächte und passe den Rückgabetag an einen Aushang an.",skillId:"monatswechsel",generate:monthLoan},
  weekly: { title: "Wochenkalender", prompt: "Trage echte Termine trotz Ausfall und Verschiebung ein.", skillId: "wochenTermine", generate: weekly },
  code: { title: "Zeichencode", prompt: "Entschlüssle zwei Zeichen und rechne mit ihren Werten.", skillId: "zeichencodes", generate: symbolCode },
  stairs: { title:"Befehlswerkstatt: Eine Treppe in kurzen Befehlen", prompt:"Programmiere die Treppe und sage ihr nächstes Ziel voraus.", skillId:"schleifen", generate:stairProgram },
  wheelChance: { title:"Zwei gleich gute Chancen", prompt:"Baue ein faires Rad und vergleiche Sternchancen.", skillId:"faireChancen", generate:fairWheel },
  library: { title:"Dienst in der Klassenbücherei", prompt:"Buche Bücher um und finde den fehlenden Beleg.", skillId:"bestandBuchen", generate:libraryDuty },
  covered: { title:"Reichen unsere Plättchen?", prompt:"Bestimme die kleinste und größte mögliche Menge.", skillId:"mengengrenzen", generate:coveredCounters },
  boxes: { title:"Welche Kiste ist leichter?", prompt:"Wiege Kisten und begründe ihre Reihenfolge.", skillId:"gewichteOrdnen", generate:boxOrder },
  cubeNet: { title: "Die Würfelschachtel", prompt: "Ergänze das Netz und finde den Deckel beim Falten.", skillId: "wuerfelNetze", generate: cubeNet },
  rollCube: { title:"Würfel kippen", prompt:"Verfolge den Stern und bestimme seine Endlage.", skillId:"wuerfelKippen", generate:rollCube },
  dotWays: { title:"Wie hast du die Punkte gesehen?", prompt:"Zeige zwei verschiedene Zerlegungen derselben Punktmenge.", skillId:"punktZerlegen", generate:dotWays },
  fractionBands: {title:"Gleich viel Farbe auf zwei Bändern",prompt:"Wähle einen Anteil, finde ihn auf einem feineren Band und bestimme seine Länge.",skillId:"bruchstreifen",generate:fractionBands},
  portions: { title:"Ist eine Hälfte immer gleich groß?", prompt:"Markiere Anteile auf zwei Tafeln und vergleiche sie.", skillId:"anteileVergleichen", generate:portionCompare },
  growth: { title:"Wie wächst die Figur?", prompt:"Baue die nächste Figur und berechne eine spätere.", skillId:"figurenWachstum", generate:growingFigure },
  ribbon: { title:"Musterband erfinden", prompt:"Lege ein Band und finde seinen kürzesten Baustein.", skillId:"musterbausteine", generate:patternRibbon },
  exchange: { title: "Die Wechselkasse", prompt: "Wechsle denselben Betrag mit den Münzen in deiner Kasse.", skillId: "muenzenWechseln", generate: exchange },
  receipt: { title:"Stimmt der Kassenbon?", prompt:"Vergleiche Warenkorb, Preisschilder und Kassenbon.", skillId:"kassenbon", generate:receipt },
  flagChain: {title:"Die Wimpelkette",prompt:"Ordne Tierwimpel nach Hinweisen. Welche Plätze werden möglich, wenn eine Karte wegfällt?",skillId:"wimpelOrdnen",generate:flagChain},
  attributes: { title:"Welche Eigenschaften passen?", prompt:"Sortiere Karten nach Form und Muster und zähle über zwei Felder.", skillId:"merkmaleSortieren", generate:attributeSort },
  targetSteps: { title: "Zielzahl in zwei Schritten", prompt: "Lege drei Karten und finde deinen Weg zur Zielzahl.", skillId: "zielzahlWege", generate: targetSteps },
  paperPunch: { title:"Die Lochmuster-Werkstatt", prompt:"Loche dein gefaltetes Papier und finde heraus, wo die Löcher beim Öffnen liegen.", skillId:"lochmuster", generate:paperPunch },
  foldCorner: { title: "Ecken prüfen mit der Falt-Ecke", prompt: "Lege eine Papierecke an und finde rechte Winkel in einer neuen Figur.", skillId: "winkelPruefen", generate: foldCorner },
  pegs: { title: "Geobrett", prompt: "Spanne ein Rechteck und ein Quadrat mit passenden Seitenlängen.", skillId: "figurenSpannen", generate: geoBoard },
  strips: { title: "Eine Geschichte mit Streifen legen", prompt: "Lege die Angaben in einen Streifenplan und baue eine passende Rechnung.", skillId: "sachaufgaben", generate: storyStrips },
  estimateLine: { title: "Wo ungefähr liegt die Zahl?", prompt: "Schätze die Lage auf dem Zahlenstrahl und vergleiche die Abstände.", skillId: "zahlenstrahl", generate: lineEstimate },
  folds: { title: "Faltwerkstatt", prompt: "Vermute Faltlinien und prüfe die Kästchen im Spiegelbild.", skillId: "spiegeln", generate: foldLines },
  bag: { title: "Was kannst du ziehen?", prompt: "Untersuche den Beutel und vergleiche deine Ziehspur.", skillId: "zufallBeutel", generate: drawBag },
  swap: { title: "Zifferntausch", prompt: "Tausche zwei Karten und untersuche ihre Stellenwerte.", skillId: "zehnerEiner", generate: digitSwap },
  parcels: { title: "Was wiegt das Päckchen?", prompt: "Wiege ein Päckchen und prüfe die Versandgrenze.", skillId: "paeckchenWiegen", generate: parcelMass },
  equalFence: { title: "Gleicher Zaun, wie viel Platz?", prompt: "Baue verschiedene Rechtecke mit demselben Zaun und vergleiche ihren Platz.", skillId: "beetflaechen", generate: equalFence },
  fence: { title: "Zaun ums Beet", prompt: "Lege Zaunstücke und vergleiche zwei Beete.", skillId: "zaunlaengen", generate: gardenFence },
  wheels: { title: "Räderwerkstatt", prompt: "Finde alle passenden Fahrrad- und Dreiradbestellungen.", skillId: "kombinatorik", generate: wheelOrders },
  repack: { title: "Anders gepackt, gleich viele", prompt: "Teile gleich volle Schachteln oder packe sie paarweise zusammen.", skillId: "gleichUmpacken", generate: repack },
  recipe: { title: "Rezept für unsere Tischgruppe", prompt: "Plane die Portionen und ergänze den Vorrat.", skillId: "gruppenrezepte", generate: groupRecipe },
  pencils: { title: "Bestellungen aus dem Stiftelager", prompt: "Packe zwei Bestellungen mit Zehnerpäckchen und losen Stiften.", skillId: "stifteBuendeln", generate: pencilOrders },
  boundWords: {title:"Zählt die Grenze mit?",prompt:"Lies die Regel, wähle passende Karten und ändere ein Wort.",skillId:"grenzwoerter",generate:boundWords},
  openVotes: { title: "Was wissen wir über die ganze Klasse?", prompt: "Verteile offene Stimmen und belege, welche Ergebnisse möglich oder sicher sind.", skillId: "offeneStimmen", generate: openVotes },
  pictures: { title: "Bilddiagramm entschlüsseln", prompt: "Lies die Legende, lege Kreise und vergleiche Stimmen.", skillId: "bilddiagramme", generate: pictogram },
  machine: { title: "Rechenmaschine", prompt: "Finde die geheime Rechenregel.", skillId: "reihen", generate: machine },
  cubes: { title: "Würfelbau", prompt: "Baue nach zwei Ansichten.", skillId: "koerper", generate: cubeModel },
  shopping: { title: "Einkaufskörbe", prompt: "Packe passend zum Geldbetrag.", skillId: "einkaufen", generate: baskets },
  shops: { title: "Einkaufszettel vergleichen", prompt: "Vergleiche die Preise für deinen ganzen Zettel.", skillId: "einkaufen", generate: shopList },
  calendar: { title: "Kalender", prompt: "Springe von Tag zu Tag.", skillId: "kalender", generate: calendar },
  pairs: { title: "Zahlenpaare", prompt: "Welche Karten gehören zusammen?", skillId: "freunde10", generate: (level) => numberPairs(level >= 4 ? 20 : 10, "+") },
  route: { title: "Rasterwege", prompt: "Folge den Pfeilen auf der Karte.", skillId: "rasterwege", generate: (level) => getSkill("rasterwege").gen({ level, avoid: [] }) },
} satisfies Record<LabTopic, Topic>;

export function makeLabTask(topic: LabTopic, requestedLevel?:Level, generateOverride?:Topic["generate"]): Task {
  const { skillId, generate } = LAB_TOPICS[topic];
  const level = requestedLevel ?? practiceLevel(masteryOf(readSave(), skillId));
  return { ...(generateOverride??generate)(level), skillId, level, id: uid() };
}

type LabState = {
  task: Task; number: number; status: "ask" | "wrong" | "right" | "reveal" | "done";
  retry: boolean; firstRight: number; hint?: string;
};

export class LabSession {
  readonly id = uid();
  state: LabState;
  private shownAt = Date.now();

  constructor(protected readonly owner: string, readonly count: number, private readonly taskAt: (number: number) => Task, readonly challenge: PracticeChallenge = "auto", private readonly fixedLevel = false) {
    this.state = { task: taskAt(1), number: 1, status: "ask", retry: false, firstRight: 0 };
  }

  answer(taskId: string, correct: boolean, hint?: string, given?: string): LabState {
    const { task, status, retry, firstRight } = this.state;
    if (this.owner !== activeProfileId() || task.id !== taskId || status !== "ask") return this.state;
    this.state = { ...this.state, status: correct ? "right" : retry ? "reveal" : "wrong",
      firstRight: firstRight + Number(!retry && correct), hint };
    const now = Date.now();
    const ms = Math.max(0, Math.min(600000, now - this.shownAt));
    if (!retry) {
      const entry = { ...(this.challenge === "auto" ? {} : {challenge:this.challenge}), t: Math.round(now / 1000), s: task.skillId, l: task.level,
        ok: correct ? 1 as const : 0 as const, ms, detail:taskDetails(task,"Üben",given) };
      update(save => ({ ...save, log: [...save.log, entry].slice(-LOG_MAX),
        mastery: this.challenge === "auto" && !this.fixedLevel ? { ...save.mastery, [task.skillId]: updateMastery(masteryOf(save, task.skillId), correct) } : save.mastery }));
    } else update(save=>({...save,log:addRetry(save.log,taskId,correct,ms,given)}));
    return this.state;
  }

  advance(taskId: string): LabState {
    const { number, task, status } = this.state;
    if (this.owner !== activeProfileId() || task.id !== taskId || status === "ask" || status === "done") return this.state;
    if (status === "wrong") {
      this.state = { ...this.state, status: "ask", retry: true };
    } else if (number === this.count) {
      this.state = { ...this.state, status: "done" };
    } else {
      this.state = { ...this.state, task: this.taskAt(number + 1), number: number + 1, retry: false, status: "ask", hint: undefined };
      this.shownAt = Date.now();
    }
    return this.state;
  }
}

export class LabRound extends LabSession {
  private retired = false;
  private readonly startGrade = readSave().grade;
  private canContinue() {
    return !this.retired && this.owner === activeProfileId() && this.startGrade === readSave().grade;
  }
  close() { this.retired = true; }
  override answer(taskId: string, correct: boolean, hint?: string, given?:string) {
    return this.canContinue() ? super.answer(taskId,correct,hint,given) : this.state;
  }
  override advance(taskId: string) {
    return this.canContinue() ? super.advance(taskId) : this.state;
  }
  remember(taskId:string) {
    const {task,status}=this.state;
    if(!this.canContinue() || taskId!==task.id || (status!=="right" && status!=="reveal"))return false;
    const note={topic:this.topic,level:task.level,source:materialHash(task),...(this.challenge==="auto"?{}:{challenge:this.challenge})};
    update(save=>({...save,labNotes:[...save.labNotes.filter(n=>n.topic!==this.topic),note]}));
    return true;
  }
  constructor(readonly topic: LabTopic, owner: string, readonly size:1|5=LAB_COUNT, previous?:number, challenge:PracticeChallenge="auto") {
    const usedBeds: import("./equalFence").BedInvestigation[]=[];
    const usedPacks: import("./repack").Packing[]=[];
    const usedOrders: import("./pencilOrders").PencilOrder[]=[];
    const usedCorners: import("./foldCorner").CornerStudy[]=[];
    const usedVotes: import("./openVotes").VoteSituation[]=[];
    super(owner, size, () => {
      const chosenLevel = practiceLevel(masteryOf(readSave(), LAB_TOPICS[topic].skillId), challenge);
      const make = (generator?: Topic["generate"]) => makeLabTask(topic, chosenLevel, generator);
      if(size===1 && previous!==undefined) return freshLabMaterial(()=>make(),previous);
      if(size===5 && topic==="pencils") return make(level=>{
        const job=pencilOrders(level,usedOrders);
        usedOrders.push(job);
        return job;
      });
      if(size===5 && topic==="foldCorner") return make(level=>{
        const job=foldCorner(level,usedCorners);
        usedCorners.push(job);
        return job;
      });
      if(size===5 && topic==="openVotes") return make(level=>{
        const job=openVotes(level,usedVotes);
        usedVotes.push(job);
        return job;
      });
      if(size===5 && topic==="repack") return make(level=>{
        const job=repack(level,usedPacks);
        usedPacks.push(job.first);
        return job;
      });
      if(size===5 && topic==="equalFence") return make(level=>{
        const job=equalFence(level,usedBeds);
        usedBeds.push(job);
        return job;
      });
      return make();
    },challenge);
  }
  replay() {
    return this.canContinue() ? new LabRound(this.topic,this.owner,this.size,this.size===1?materialHash(this.state.task):undefined,this.challenge) : null;
  }
}
