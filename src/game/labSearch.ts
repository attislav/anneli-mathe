import { LAB_TOPICS } from "./lab";
import { LAB_TOPIC_IDS, type LabTopic } from "./schoolSelection";

const keywords: Record<LabTopic, string> = {
  columnAdd:"Übertrag Stellenwerttafel schriftlich Plus Addition bündeln", columnSubtract:"schriftlich Minus Subtraktion Entbündeln ausleihen tauschen",
  paperPunch:"Papier falten lochen Löcher Lochung Symmetrie spiegeln Spiegelbild Muster aufklappen",
  foldCorner:"rechter Winkel Innenwinkel Ecken Papier Geometrie",
  pencils:"Stifte Lager Bestellung Zehner Einer bündeln entbündeln",
  boundWords:"mindestens höchstens weniger als mehr als Grenze Zahlwort Mathewörter Sprache",
  openVotes:"Abstimmung Umfrage Stimmen Gleichstand gewinnen sicher möglich",
  repack:"Schachteln Umpacken halbieren verdoppeln Einmaleins mal Gruppen",
  equalFence:"Beet Garten Zaun Umfang Fläche Rechteck",
  walk:"Kilometer Meter Wandern Entfernung Umleitung Weg Strecke Messrad",
  shapeFamily:"Viereck Quadrat Rechteck Raute Familie Winkel Seiten Gegenbeispiel sortieren",
  groupRates:"Preis Tarif Angebote Gruppenkurs Gruppe Kosten Geld einmalig pro Kind Euro günstiger Modellieren",
  tareScale:"Küchenwaage Waage Tara tarieren Gramm Gewicht Masse Zutaten Schüssel Schuessel Leergewicht Inhalt",
  stopwatch:"Stoppuhr Staffel Sport Lauf Laufzeit Zeitdauer Zwischenzeit Teilstrecke Minuten Sekunden Zeitunterschied Zeitspanne",
  weatherDiary:"Wetter Temperatur Thermometer Grad Celsius kälter wärmer Wärme Erwärmung Abkühlung Tabelle Daten Messung",
  roundReport:"runden gerundet Überschlag schätzen ungefähr rund Nachbarzehner Nachbarhunderter Grenze",
  stamps:"Körper geometrisch Fläche rund Stempel Abdruck Würfel Kugel Zylinder Kegel Pyramide Quader Kreis Quadrat Druck",
  crossTable:"Kreuztabelle Tabelle Statistik Zeilen Spalten Summen fehlen AG Liste Klasse zählen",
  numberWords:"Zahlwort Zahlwörter lesen Deutsch schreiben Zahlendreher Einer Zehner Wortkarten Zahlenwörter",
  bagChances:"Chance Zufall Wahrscheinlichkeit vergleichen Beutel Stern Plättchen Anteile gleich groß",
  rodMeasure:"messen Messstäbe eigene Einheiten Länge Messung Stäbe Lücke Überlappung Startmarke",
  glueStrips:"Klebestreifen Papierband Länge kleben Zentimeter überlappen überdecken Band doppelt",
  scaleMap:"Maßstab Massstab Karte Kartenplan Raster Plan vergrößern verkleinern Garten Meter umrechnen",
  twiceMore:"verdoppeln doppelt zwei mehr doppelte Menge Plättchen Vergleich Sprache zusätzlich",
  restPacking:"Teilen Geteilt Division mit Rest dividieren Packen Tüten Gruppen Quotient Rest Probe",
  middle:"Mitte Mittelpunkt Nachbarn gleich weit Abstand Zahlenstrahl Hälfte Lücke",
  bread:"Bruchteile Bruch Brüche teilen Brot Hälften Viertel gerecht Portionen Gäste",
  nearDoubles:"Fast verdoppeln Nachbaraufgabe Plus Summe Plättchen Ausgleichen Verdopplung Kopfrechnen",
  shadowBuild:"würfel wuerfel schatten umriss silhouettes ansicht höhenplan bauwerk stapel",
  queue:"ordnungszahlen platz reihe rangfolge wievielte davor dahinter vor hinter schlange fotoreihe position erster zweiter dritter",
  sumGap:"summe unterschied abstand differenz zusammen gleich mehr weniger transfer umschläge verteilen sammelkarten",
  countTrail:"zählen zaehlen abzählen plättchen gruppe menge strich fehler vergessen doppelt zählspur einzeln ungeordnet jedes genau einmal",
  robotPace:"bodenroboter roboterrennen signal schrittweite regel tabelle tempo schneller einholen aufholen vorsprung zeit weg geschwindigkeit",
  reverseChain:"Rechenmaschine Zahlenmaschine Umkehraufgabe Rückweg Startzahl Rechenketten",
  calibration:"Messskala Messbecher Waage ablesen einstellen kalibrieren Milliliter Gramm Werkzeug",
  chartScales:"Diagramm Säule Skala Kästchen Maßstab vergleichen Daten",
  connection:"Zug Bus umsteigen Fahrplan Haltestelle Verspätung Anschluss Fußweg Bahnhof",
  sharedTime:"Treffen verabreden Uhr Uhrzeit Freizeit", morning:"Uhr Uhrzeit Tagesplan Pause", bus:"Uhr Uhrzeit Fahrzeit Abfahrt",
  monthLoan:"Kalender Jahr Monat Monatswechsel Jahreswechsel Tage Nächte Rückgabe Bücherei Datum Februar Schaltjahr",
  weekly:"Woche Termin Datum", calendar:"Datum Monate Tage", shopping:"Geld einkaufen Cent bezahlen",
  shops:"Geld Einkauf Preise sparen", exchange:"Geld Münzen Cent wechseln tauschen Kasse", receipt:"Geld Bon Kasse bezahlen", rope:"Länge Zentimeter messen",
  parcels:"Gewicht Gramm Kilogramm Paket", boxes:"Waage Gewicht schwer", fence:"Umfang Meter Rand", juice:"Liter Flüssigkeit messen",
  targetSteps:"plus minus Ziel", pairs:"Zehnerfreunde ergänzen", dotWays:"Punkte zerlegen Mengen", covered:"Menge schätzen reichen",
  questionCards:"Geheimzahl Zahlenrätsel Ja Nein eigene Fragen stellen gerade Endziffer größer kleiner ausschließen",
  window:"Hunderterfeld Nachbarzahlen", detective:"Geheimzahl Zahlenrätsel", machine:"Regel Zahlenfolge",
  wallLab:"Zahlenmauer Rechenmauer bauen Grundstein Deckstein Spitze Addition Muster verändern verdoppeln",
  packets:"Addition Summe Summanden", split:"mal multiplizieren Einmaleins", chocolate:"teilen gerecht Hälfte Viertel",
  fractionBands:"Bruch Brüche Bruchstreifen Anteile Hälfte Drittel Sechstel Achtel Zentimeter Band",
  portions:"Hälfte Viertel Schokolade", claims:"gerade ungerade beweisen", methods:"plus minus rechnen", family:"Umkehraufgaben plus minus",
  rest:"teilen Gruppen Rest", balance:"Waage Gleichgewicht", code:"Geheimzeichen Rätsel Ziffern", swap:"Zehner Einer Ziffern",
  estimateLine:"Zahlenstrahl schätzen Mitte", viewpoint:"Blickrichtung Tisch links rechts", pegs:"Gummiband Ecken Rechteck Quadrat",
  growth:"Figurenfolge Muster wachsen", ribbon:"Muster wiederholen", folds:"Falten spiegeln Symmetrie",
  tiles:"Fläche legen drehen", cubeNet:"Würfel Netz Würfelnetz faltbare Schachtel Deckel Geometrie", rollCube:"Würfel rollen drehen", cubes:"Würfel bauen Bauplan", tower:"Würfel Turm Seitenansicht",
  route:"Raster Pfeile Richtung", stairs:"Programmieren Schleife Pfeile", map:"Koordinaten Plan Legende",
  flagChain:"Wimpel Reihenfolge Logik Hinweis Möglichkeiten ordnen kombinieren links neben Position Platz",
  attributes:"sortieren Eigenschaften Formen", library:"Bücher ausleihen Bestand", wheelChance:"fair Glücksrad Wahrscheinlichkeit",
  survey:"Umfrage Stimmen zählen", strips:"Textaufgabe Sachaufgabe Streifen", bag:"Zufall Wahrscheinlichkeit Beutel",
  wheels:"Fahrrad Dreirad kombinieren", recipe:"Kochen Zutaten Portionen", pictures:"Diagramm Stimmen Bilder",
  questions:"Sachaufgabe Textaufgabe Frage erfinden", ways:"kombinieren Möglichkeiten Wege", clarify:"Sachaufgabe Textaufgabe Angaben",
};
export const suggestedTerms = ["Treffen", "Uhr", "Würfel", "fair", "Falten", "Geld"];
export function normalizeSearch(text: string) {
  return text.normalize("NFC").toLowerCase().replaceAll("ä","ae").replaceAll("ö","oe").replaceAll("ü","ue")
    .replaceAll("ß","ss").replace(/[^a-z0-9]+/g," ").trim();
}
const index = LAB_TOPIC_IDS.map(topic => ({ topic, title: normalizeSearch(LAB_TOPICS[topic].title),
  words: [LAB_TOPICS[topic].title, keywords[topic], LAB_TOPICS[topic].prompt].map(text => normalizeSearch(text).split(" ")) }));
export function findLabTopics(query: string): LabTopic[] {
  const normalized = normalizeSearch(query);
  if (!normalized) return [];
  const terms = normalized.split(" ");
  return index.map(({topic,title,words}) => {
    if (title === normalized) return {topic,score:100000};
    let score = 0;
    for (const term of terms) {
      let best = 0;
      for (const [i,field] of words.entries()) {
        if (field.includes(term)) best = Math.max(best,[12,10,7][i]);
        else if (field.some(word => word.startsWith(term))) best = Math.max(best,[8,6,3][i]);
      }
      if (!best) return {topic,score:0};
      score += best;
    }
    return {topic,score};
  }).filter(hit => hit.score > 0).sort((a,b) => b.score-a.score || LAB_TOPICS[a.topic].title.localeCompare(LAB_TOPICS[b.topic].title,"de"))
    .map(hit => hit.topic);
}
