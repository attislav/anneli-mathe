import {drawShape,rightCorners,type Point} from "./foldCorner";
import {pick,shuffle} from "./random";
import type {Level,ShapeFamilyTask} from "./types";

export type ShapeFamilyData={figures:Point[][];reasonOrder:number[]};
export type FamilyName="square"|"rectangle"|"other";
export const familyNames:Record<FamilyName,string>={square:"Quadrat und Rechteck",rectangle:"Rechteck, kein Quadrat",other:"Keines von beiden"};
const square:Point[]=[[0,0],[4,0],[4,4],[0,4]];
const rectangles:Point[][]=[[[0,0],[6,0],[6,3],[0,3]],[[0,0],[3,0],[3,5],[0,5]]];
const others:Point[][]=[
  [[0,0],[4,3],[0,6],[-4,3]], // Raute: alle Seiten gleich lang, keine rechte Ecke
  [[0,0],[6,0],[5,4],[0,4]],
  [[0,0],[6,0],[8,3],[2,3]]
];
export function shapeFacts(points:Point[]){
  const lengths=points.map(([x,y],i)=>{
    const next=points[(i+1)%points.length];
    return (next[0]-x)**2+(next[1]-y)**2;
  });
  const right=rightCorners(points).length;
  const equal=new Set(lengths).size===1;
  const family:FamilyName=right===4?(equal?"square":"rectangle"):"other";
  return {right,equal,family};
}
export function shapeIssue(points:Point[],choice:FamilyName){
  const facts=shapeFacts(points);
  if(choice===facts.family)return null;
  if(facts.right!==4)return "Öffne „Eigenschaften prüfen“ und schau auf die Anzahl der rechten Winkel. Ein Rechteck braucht vier rechte Winkel.";
  if(!facts.equal)return "Die vier Winkel passen. Vergleiche jetzt eine lange und eine kurze Seite.";
  return "Vier rechte Winkel passen zum Rechteck. Welche Familie passt zusätzlich, wenn alle Seiten gleich lang sind?";
}
export const cardName=(index:number)=>String.fromCharCode(65+index);
export function shapeFamily(level:Level):Omit<ShapeFamilyTask,"id"|"level"|"skillId">{
  const templates=[square,pick(rectangles),pick(others)];
  if(level>=3)templates.push(pick([square,...rectangles,...others]));
  const figures=shuffle(templates).map(points=>drawShape(points,level>=2&&pick([true,false]),pick([1,2]),pick([true,false])));
  const groups=figures.map(points=>shapeFacts(points).family);
  const examples=groups.flatMap((group,i)=>group==="rectangle"?[cardName(i)]:[]);
  return {format:"shape-family",figures,reasonOrder:shuffle([0,1,2]),question:"Welche Vierecke gehören zur Rechteck-Familie?",
    hint:"Ein Rechteck hat vier rechte Winkel. Ein Quadrat hat dazu vier gleich lange Seiten.",
    solution:groups.map((group,i)=>cardName(i)+": "+familyNames[group]).join(" · ")+". Ein Rechteck mit unterschiedlich langen Seiten widerlegt die Behauptung: "+examples.join(" oder ")+"."};
}
