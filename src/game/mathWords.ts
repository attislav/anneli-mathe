type MathWord = { term: string; forms: string[]; meaning: string; beforeNumber?: boolean };

const words: MathWord[] = [
  {term:"spätestens",forms:["spätestens"],meaning:"Die angegebene Uhrzeit ist der letzte passende Zeitpunkt. Genau dann oder früher ist rechtzeitig."},
  {term:"frühestens",forms:["frühestens"],meaning:"Die angegebene Uhrzeit ist der erste passende Zeitpunkt. Genau dann oder später passt."},
  {term:"mindestens",forms:["mindestens","wenigstens"],meaning:"Die genannte Zahl ist die kleinste erlaubte Zahl. Sie zählt mit."},
  {term:"höchstens",forms:["höchstens","maximal"],meaning:"Die genannte Zahl ist die größte erlaubte Zahl. Sie zählt mit."},
  {term:"mehr als",forms:["mehr als","größer als"],beforeNumber:true,meaning:"Die Zahl ist größer als die genannte Zahl. Die genannte Zahl selbst bleibt draußen."},
  {term:"weniger als",forms:["weniger als","kleiner als"],beforeNumber:true,meaning:"Die Zahl ist kleiner als die genannte Zahl. Die genannte Zahl selbst bleibt draußen."},
  {term:"insgesamt",forms:["insgesamt","gesamtzahl","gesamtmenge"],meaning:"Die Gesamtmenge enthält alle Teile zusammen."},
  {term:"je oder pro",forms:["je","pro","jeweils"],meaning:"Die Angabe gilt für jede einzelne Gruppe. Bei drei Stiften pro Becher hat jeder Becher drei Stifte."},
  {term:"gleichmäßig",forms:["gleichmäßig","zu gleichen teilen","gerecht auf"],meaning:"Die Mengen oder Abstände sind gleich. Beim Verteilen bekommt jede Gruppe gleich viel."},
  {term:"übrig",forms:["übrig","rest","restmenge"],meaning:"Das ist der Teil, der beim Wegnehmen oder Verteilen noch da ist."},
  {term:"doppelt so viel",forms:["doppelt","verdoppeln","verdopple"],meaning:"Nimm die gleiche Menge noch einmal dazu. Aus einem Paar Socken werden so zwei Paare."},
  {term:"die Hälfte",forms:["hälfte","hälften","halb so","halbieren","halbiere"],meaning:"Teile das Ganze in zwei gleich große Teile. Einer dieser Teile ist die Hälfte."},
  {term:"Unterschied",forms:["unterschied","differenz"],meaning:"So weit liegen zwei Zahlen auseinander. Zwischen vier und sieben liegen drei Schritte."},
  {term:"Umfang",forms:["umfang","zaunumfang"],meaning:"Die Länge einmal ganz außen herum, bis du wieder am Start bist."},
  {term:"Fläche",forms:["fläche","flächeninhalt","beetfläche"],meaning:"Der Platz innerhalb eines Randes. Mit gleich großen Kästchen kannst du messen, wie groß er ist."},
  {term:"Skala",forms:["skala","messskala"],meaning:"Eine Reihe von Strichen mit Zahlen auf einem Messgerät. Prüfe, wie viel ein Schritt von einem Strich zum nächsten bedeutet."},
  {term:"Übertrag",forms:["übertrag","überträge"],meaning:"Beim schriftlichen Addieren bündelst du zehn Einer zu einem Zehner. Diesen Zehner rechnest du in der nächsten Spalte mit. Das geht auch bei größeren Stellen."},
  {term:"entbündeln",forms:["entbündeln","entbündele","entbündle"],meaning:"Tausche eine größere Einheit in zehn kleinere. Ein Zehner wird zu zehn Einern. Der Wert bleibt gleich."},
  {term:"Anschluss",forms:["anschluss","anschlussfahrt","umsteigen","umsteigezeit"],meaning:"Beim Umsteigen verlässt du das erste Fahrzeug und gehst zum nächsten. Diese zweite Fahrt ist dein Anschluss."},
  {term:"Verspätung",forms:["verspätung","verspätet"],meaning:"Etwas passiert später als geplant. Fährt der Bus später ab, verschiebt sich seine Abfahrt nach hinten."},
  {term:"gegenüber",forms:["gegenüber","gegenüberliegend","gegenüberliegende"],meaning:"Auf der anderen Seite. Beim Würfel haben zwei gegenüberliegende Flächen keine gemeinsame Kante."},
  {term:"waagerecht",forms:["waagerecht","waagerechte","waagerechten"],meaning:"Von links nach rechts wie die Oberfläche von ruhigem Wasser."},
  {term:"senkrecht zueinander",forms:["senkrecht zueinander","rechter winkel","rechten winkel"],meaning:"Zwei Linien treffen sich so wie zwei Ränder an einer Ecke von einem Blatt Papier."},
];

export function wordsIn(text: string): MathWord[] {
  const phrase = " " + (text.normalize("NFC").toLocaleLowerCase("de").match(/[\p{L}\p{N}]+/gu) ?? []).join(" ") + " ";
  return words.filter(word=>word.forms.some(form=>word.beforeNumber
    ? new RegExp(" "+form+" [0-9]").test(phrase) : phrase.includes(" "+form+" ")));
}
