import { useId, useState } from "react";
import { movePlaces, placeNames, placeTotal, type PlaceCounts, type PlaceMove } from "./scratchMaterial";

type Counter = "rot"|"blau"|null;
type Tool = "Plättchen"|"Stellenwerte"|"Notiz";
const tools:Tool[]=["Plättchen","Stellenwerte","Notiz"];
const button="min-h-11 rounded-xl border-2 px-2 disabled:opacity-40";
const placeIndices=[2,1,0] as const;

export function Scratchpad(){
  const [open,setOpen]=useState(false);
  const [tool,setTool]=useState<Tool>("Plättchen");
  const [pen,setPen]=useState<Counter>("rot");
  const [counterSteps,setCounterSteps]=useState<Counter[][]>([Array<Counter>(20).fill(null)]);
  const [placeSteps,setPlaceSteps]=useState<PlaceCounts[]>([[0,0,0]]);
  const [note,setNote]=useState("");
  const [showCount,setShowCount]=useState(false);
  const id=useId();
  const counters=counterSteps[counterSteps.length-1];
  const places=placeSteps[placeSteps.length-1];
  const reds=counters.filter(c=>c==="rot").length;
  const blues=counters.filter(c=>c==="blau").length;
  function paint(index:number){
    if(counters[index]===pen)return;
    const next=[...counters];next[index]=pen;
    setCounterSteps([...counterSteps.slice(-30),next]);
  }
  function changePlaces(move:PlaceMove){
    const next=movePlaces(places,move);
    if(next)setPlaceSteps([...placeSteps.slice(-30),next]);
  }
  const action=(move:PlaceMove,label:string)=> <button key={label} type="button" className={button+" bg-white"}
    disabled={!movePlaces(places,move)} onClick={()=>changePlaces(move)}>{label}</button>;
  return <section className="my-2 rounded-xl border-2 border-ink/20 bg-white px-3 text-ink">
    <button type="button" className="min-h-11 w-full text-left font-bold" aria-expanded={open} aria-controls={id} onClick={()=>setOpen(!open)}>
      {open?"Rechenblatt zuklappen":"Rechenblatt öffnen"}
    </button>
    <div id={id} hidden={!open}>{open&&<div className="grid gap-3 pb-3">
      <div role="group" aria-label="Werkzeug wählen" className="flex flex-wrap gap-1">{tools.map(t=><button type="button" key={t} aria-pressed={t===tool}
        className={button+(t===tool?" border-grape bg-grape-light":" bg-white")} onClick={()=>setTool(t)}>{t}</button>)}</div>
      {tool==="Plättchen"&&<>
        <div role="group" aria-label="Plättchenfarbe oder Radierer" className="flex flex-wrap gap-1">{(["rot","blau",null] as const).map(color=><button type="button"
          className={button+(pen===color?" border-ink bg-sun-light":" bg-white")} key={color??"weg"} aria-pressed={pen===color} onClick={()=>setPen(color)}>
          {color==="rot"?"Rot ●":color==="blau"?"Blau ◉":"Wegnehmen"}</button>)}</div>
        <div className="grid gap-3">{[0,1].map(ten=><div role="group" aria-label={ten===0?"Erstes Zehnerfeld":"Zweites Zehnerfeld"} key={ten} className="grid max-w-xs grid-cols-5 border-2 border-ink">
          {counters.slice(ten*10,ten*10+10).map((value,pos)=>{
            const index=ten*10+pos;return <button key={index} type="button" className="grid min-h-11 place-items-center border border-ink/30 bg-white"
              aria-label={`Feld ${index+1}, ${value??"leer"}`} onClick={()=>paint(index)}>
              {value&&<span aria-hidden="true" className={"text-3xl leading-none "+(value==="rot"?"text-red-700":"text-blue-800")}>{value==="rot"?"●":"◉"}</span>}
            </button>;
          })}</div>)}</div>
        <div className="flex flex-wrap gap-1"><button type="button" className={button} aria-pressed={showCount} onClick={()=>setShowCount(!showCount)}>{showCount?"Anzahl verdecken":"Plättchen zählen"}</button>
          <button type="button" className={button} disabled={counterSteps.length===1} onClick={()=>setCounterSteps(counterSteps.slice(0,-1))}>Letztes Plättchen zurück</button></div>
        {showCount&&<p aria-live="polite">{reds} rot + {blues} blau = {reds+blues} Plättchen</p>}
      </>}
      {tool==="Stellenwerte"&&<>
        <p>Lege eine Zahl bis 1000. Beim Tauschen bleibt ihr Wert gleich.</p>
        <div className="grid grid-cols-3 gap-1">{placeIndices.map(place=><section key={place} aria-label={placeNames[place]} className="grid gap-1 rounded-xl bg-sky-light p-1 text-center">
          <h3 className="font-bold">{placeNames[place]}</h3><span className="font-display text-xl">{places[place]}</span>
          {(["add","remove"] as const).map(kind=><button key={kind} type="button" className={button+" bg-white"} aria-label={placeNames[place]+(kind==="add"?" dazulegen":" wegnehmen")}
            disabled={!movePlaces(places,{kind,place})} onClick={()=>changePlaces({kind,place})}>{kind==="add"?"+":"−"}</button>)}</section>)}</div>
        <div className="flex flex-wrap gap-1">{([0,1] as const).map(lower=><div key={lower} className="flex flex-wrap gap-1">
          {action({kind:"bundle",lower},`10 ${placeNames[lower]} → 1 ${placeNames[lower+1]}`)}
          {action({kind:"unbundle",lower},`1 ${placeNames[lower+1]} → 10 ${placeNames[lower]}`)}
        </div>)}</div>
        <p aria-live="polite">Wert insgesamt: {placeTotal(places)}</p>
        <button type="button" className={button} disabled={placeSteps.length===1} onClick={()=>setPlaceSteps(placeSteps.slice(0,-1))}>Letzten Schritt zurück</button>
      </>}
      {tool==="Notiz"&&<label className="grid gap-1 font-bold">Meine Zwischenrechnung
        <textarea className="min-h-20 rounded-xl border-2 bg-white p-2" value={note} onChange={event=>setNote(event.target.value)} />
      </label>}
      <p className="text-sm">Dein Blatt bleibt bei dieser Aufgabe. Die nächste startet mit einem leeren Blatt.</p>
    </div>}</div>
  </section>;
}
