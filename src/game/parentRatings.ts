import {gradeWorlds, type Grade} from "./worlds";

export const ratingSkills = {
  freunde10:"Zahlen zur 10 oder 20 ergänzen",
  plus20:"Bis 20 addieren und subtrahieren",
  zehnerEiner:"Zahlen mit Zehnern und Einern legen, lesen und verändern",
  verteilen:"Eine Menge gerecht aufteilen",
  uhrLesen:"Uhrzeiten ablesen",
  einkaufen:"Mit Geld einkaufen",
  lineal:"Am Lineal Längen ablesen und Strecken zeichnen",
  rasterwege:"Wege auf einem Raster verfolgen",
  strichliste:"Strichlisten lesen",
  hunderter:"Hunderter, Zehner und Einer bis 1000 bestimmen",
  zahlenstrahl1000:"Zahlen bis 1000 am Zahlenstrahl finden",
  ergaenzen1000:"Zum Hunderter oder Tausender ergänzen",
  wanderStrecken:"Kilometerpfosten lesen und eine geänderte Wegstrecke berechnen",
  gruppenTarife:"Gruppenpreise und Kinderpreise unterscheiden und für eine neue Gruppengröße vergleichen",
  taraWiegen:"Schüsseln tarieren und das Gewicht von Zutaten bestimmen",
  stoppzeiten:"Aus Zwischenstand und Zielzeit die Dauer einer Teilstrecke berechnen und Laufzeiten vergleichen",
  wetterdaten:"Temperaturen vergleichen und fehlende Messwerte erschließen",
  rundenDeuten:"Zahlen runden, Überschläge bilden und gerundete Angaben deuten",
  kreuztabellen:"Fehlende Angaben in einer Kreuztabelle ergänzen und passende Felder für eine Frage auswählen",
  chancenVergleichen:"Chancen bei Beuteln mit unterschiedlich vielen Plättchen vergleichen",
  planSkala:"Orte und Abstände auf einem Plan mit anderer Skala zeichnen und die wirkliche Weglänge bestimmen",
  bruchstreifen:"Gleich große Anteile auf feiner geteilte Streifen übertragen und in Zentimetern messen",
  restPruefen:"Durch selbst gewählte Teilmengen teilen und prüfen, ob der Rest kleiner als eine volle Gruppe ist",
  brotAnteile:"Mehrere ganze Brote in gleich große Portionen teilen und als Viertelstücke für weitere Personen berechnen",
  schattenBauen:"Ich kann unterschiedliche Würfelgebäude mit denselben zwei Ansichten bauen.",
  summeAbstand:"Ich finde zwei Mengen, wenn ich ihre Summe und ihren Unterschied kenne.",
  gleichschritt:"Ich vergleiche zwei Wege mit festem Zuwachs und verschiedenem Startplatz.",
  skalaKalibrieren:"Den Wert eines Skalenabschnitts bestimmen und Messwerte einstellen",
  anschlussPlanen:"Fahrten mit Umsteigen planen und bei Verspätung ändern",
  malOderGeteilt:"Zu Geschichten die passende Mal- oder Geteiltaufgabe wählen und ausrechnen",
  teilprodukte:"Zweistellige Zahlen in Teilen malnehmen",
  teilquotienten:"In Teilen teilen und mit Mal prüfen",
  spaltenPlus:"Zahlen untereinander addieren und Überträge eintragen",
  spaltenMinus:"Beim schriftlichen Subtrahieren Stellenwerte entbündeln",
  schriftPlus:"Bis 1000 in Teilschritten addieren",
  schriftMinus:"Bis 1000 in Teilschritten subtrahieren",
} as const;
export type RatingSkill=string;
const featuredSkills=Object.keys(ratingSkills);
export const gradeThreeSkills:RatingSkill[]=["hunderter","zahlenstrahl1000","ergaenzen1000","schriftPlus","schriftMinus","teilprodukte","teilquotienten","spaltenPlus","spaltenMinus","malOderGeteilt","anschlussPlanen","wanderStrecken","gruppenTarife","stoppzeiten","wetterdaten","rundenDeuten","kreuztabellen","chancenVergleichen","planSkala","restPruefen","bruchstreifen","brotAnteile","taraWiegen","schattenBauen","summeAbstand","gleichschritt","skalaKalibrieren"];
export const gradeTwoSkills=featuredSkills.filter(id=>!gradeThreeSkills.includes(id));
function pathIds(grade:Grade){
  return new Set(gradeWorlds(grade).flatMap(world=>world.nodes.flatMap(node=>node.skills)));
}
const pathByGrade={2:pathIds(2),3:pathIds(3)};
export const ratingSkillIds=[...new Set([...featuredSkills,...pathByGrade[2],...pathByGrade[3]])];
export function rateableForGrade(grade:Grade,skill:string){return pathByGrade[grade].has(skill);}
export type FoundationChoices = Partial<Record<RatingSkill, boolean>>;
export function normalizeFoundationChoices(value:unknown):FoundationChoices {
  const choices:FoundationChoices={};
  if(value && typeof value==="object")for(const skill of gradeTwoSkills){
    const selected=(value as Record<string,unknown>)[skill];
    if(typeof selected==="boolean")choices[skill]=selected;
  }
  return choices;
}
export function foundationSelected(save:{foundationChoices:FoundationChoices;parentRatings:ParentRatings},skill:RatingSkill){
  return save.foundationChoices[skill] ?? (save.parentRatings[skill]==="practice");
}
export type ParentRating="familiar"|"practice";
export type ParentRatings=Partial<Record<RatingSkill,ParentRating>>;
export function normalizeRatings(value:unknown):ParentRatings {
  const result:ParentRatings={};
  if(!value||typeof value!=="object"||Array.isArray(value))return result;
  for(const id of ratingSkillIds){
    if(!Object.prototype.hasOwnProperty.call(value,id))continue;
    const rating=(value as Record<string,unknown>)[id];
    if(rating==="familiar"||rating==="practice")result[id]=rating;
  }
  return result;
}
