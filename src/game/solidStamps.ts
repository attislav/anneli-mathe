import {pick,shuffle} from "./random";
import type {Level,SolidId,StampTask} from "./types";

export type Stamp="circle"|"square"|"rectangle"|"triangle"|"none";
export const stampName:Record<Stamp,string>={circle:"Kreis",square:"Quadrat",rectangle:"Rechteck mit langer und kurzer Seite",triangle:"Dreieck",none:"Kein voller Abdruck"};
type Surface={name:string;stamp:Stamp};
const surface=(name:string,stamp:Stamp):Surface=>({name,stamp});
export const models:Record<SolidId,{name:string;surfaces:Surface[]}>={
  wuerfel:{name:"Würfel",surfaces:[surface("Boden","square"),surface("Vordere Seite","square"),surface("Seite rechts","square")]},
  quader:{name:"Quader mit drei verschieden langen Kanten",surfaces:[surface("Boden","rectangle"),surface("Vordere Seite","rectangle"),surface("Seite rechts","rectangle")]},
  kugel:{name:"Kugel",surfaces:[surface("Runde Außenseite","none")]},
  zylinder:{name:"Zylinder",surfaces:[surface("Boden","circle"),surface("Oberseite","circle"),surface("Gebogene Seite","none")]},
  kegel:{name:"Kegel",surfaces:[surface("Boden","circle"),surface("Gebogene Seite","none")]},
  pyramide:{name:"Pyramide mit quadratischem Boden",surfaces:[surface("Boden","square"),surface("Vordere Seitenfläche","triangle")]}
};
export const evidence={
  zylinder:{stamp:"circle",clue:"Zwei verschiedene flache Seiten drucken jeweils einen Kreis.",needed:[0,1]},
  kegel:{stamp:"circle",clue:"Der Körper hat nur eine flache Seite. Der Rest seiner Oberfläche ist gebogen.",needed:[0,1]},
  wuerfel:{stamp:"square",clue:"Eine Seitenfläche druckt auch ein Quadrat.",needed:[0,1]},
  pyramide:{stamp:"square",clue:"Eine Seitenfläche druckt ein Dreieck.",needed:[0,1]},
} as const;
export type StampData={target:keyof typeof evidence;tray:SolidId[]};
export function possibleBodies(task:StampData){
  return task.tray.filter(id=>models[id].surfaces.some(s=>s.stamp===evidence[task.target].stamp));
}
export function bodiesIssue(task:StampData,marked:SolidId[]){
  const expected=possibleBodies(task);
  if(marked.some(id=>!expected.includes(id)))return "Prüfe jede markierte Form: Gibt es an diesem Körper eine passende flache Seite?";
  if(expected.some(id=>!marked.includes(id)))return "Ein anderer Körper auf dem Tablett kann dieselbe Form drucken. Probiere auch seinen Boden.";
  return null;
}
export function proofIssue(task:StampData,body:SolidId,surfaces:number[]){
  if(body!==task.target)return "Der erste Abdruck passt, wenn du eine passende flache Seite findest. Vergleiche jetzt auch den zweiten Hinweis mit deinen Stempelproben.";
  const required=evidence[task.target].needed;
  if(task.target==="wuerfel"){
    return new Set(surfaces.filter(i=>models.wuerfel.surfaces[i]?.stamp==="square")).size>=2?null:"Zeige quadratische Abdrücke von zwei verschiedenen Flächen.";
  }
  return required.every(i=>surfaces.includes(i))?null:"Probiere den Boden und die andere Seite aus dem zweiten Hinweis. Verschiedene Seiten liefern deinen Beleg.";
}
export function solidStamps(level:Level):Omit<StampTask,"id"|"level"|"skillId">{
  const target=pick(["zylinder","kegel","wuerfel","pyramide"] as const);
  const family:SolidId[]=evidence[target].stamp==="square"?["wuerfel","pyramide"]:["zylinder","kegel"];
  const others=shuffle((Object.keys(models) as SolidId[]).filter(id=>!family.includes(id)));
  const tray=shuffle([...family,...others.slice(0,level<=2?1:level===3?2:3)]);
  const task={target,tray};
  return {format:"solid-stamps",...task,question:"Welche Körper können diesen Abdruck hinterlassen?",
    hint:"Drücke eine flache Seite gerade auf das Papier. Eine gebogene Seite liefert so keine volle Stempelfläche.",
    solution:"Der erste Abdruck passt zu: "+possibleBodies(task).map(id=>models[id].name).join(", ")+". Beide Hinweise passen zu diesem Modell: "+models[target].name+"."};
}
