"use client";

import {useEffect,useRef,useState} from "react";
import {Rocket, Star} from "lucide-react";
import {FLIGHTS, LANDING_POINTS, rocketFlight, type Flight} from "@/game/starRocket";
import {Button} from "@/ui/Button";

const signed = (number:number) => number > 0 ? "+"+number : String(number);

function FlightLine({flight,position}: {flight:Flight;position:number}) {
  const x = (n:number) => 16 + (n-flight.low)/(flight.high-flight.low)*288;
  return <svg viewBox="0 0 320 88" className="w-full" role="img"
    aria-label={`Zahlenstrahl von ${flight.low} bis ${flight.high}. Rakete auf ${position}, Zielstern bei ${flight.target}.`}>
    <path d="M16 52H304" stroke="white" strokeWidth="2"/>
    {Array.from({length:21},(_,i)=>flight.low+i).map(n=><g key={n}>
      <path d={`M${x(n)} 52v${n%5===0?10:5}`} stroke="white" strokeWidth="2"/>
      {n%5===0&&<text x={x(n)} y="79" fill="white" textAnchor="middle" fontSize="13">{n}</text>}
    </g>)}
    <Star x={x(flight.target)-8} y="35" width="16" height="16" fill="#FFD23F" color="#FFD23F"/>
    <Rocket x={x(position)-14} y="5" width="28" height="28" color="white" fill="#7B4DFF"/>
    <path d={`M${x(position)} 33v18`} stroke="#9BE4FF" strokeDasharray="2 2"/>
  </svg>;
}

export function StarRocket({onEnd,onScore}:{onEnd:(score:number)=>void;onScore?:(score:number)=>void}){
  const [index,setIndex]=useState(0);
  const [flight,setFlight]=useState(()=>rocketFlight(0));
  const [route,setRoute]=useState<number[]>([]);
  const [landed,setLanded]=useState(false);
  const [feedback,setFeedback]=useState("");
  const ended=useRef(false);
  const flightHeading = useRef<HTMLHeadingElement>(null);
  const continueButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (landed) continueButton.current?.focus();
    else flightHeading.current?.focus();
  }, [index, landed]);
  const position=route.at(-1)??flight.start;
  const score=(index+Number(landed))*LANDING_POINTS;
  function end(){
    if(!ended.current){ended.current=true;onEnd(score);}
  }
  function check(){
    if(position===flight.target){
      setLanded(true);onScore?.((index+1)*LANDING_POINTS);
      setFeedback("Gelandet! Deine Rakete hat den Stern erreicht.");
    } else {
      const remaining=flight.target-position;
      setFeedback(`Dein Stern liegt noch ${Math.abs(remaining)} ${Math.abs(remaining)===1?"Schritt":"Schritte"} ${remaining>0?"rechts":"links"}.`);
    }
  }
  return <main className="mx-auto flex min-h-dvh max-w-xl flex-col gap-4 bg-night px-4 py-6 text-white">
    <header className="flex items-center justify-between"><h1 className="font-display text-3xl">Sternen-Rakete</h1>
      <span>{score} Punkte</span></header>
    <section className="rounded-3xl bg-night-light p-4">
      <h2 ref={flightHeading} tabIndex={-1} className="font-display text-2xl">Flug {index+1} von {FLIGHTS}</h2>
      <p>Start {flight.start} · Ziel {flight.target}</p>
      <FlightLine flight={flight} position={position}/>
      <p className="font-bold" aria-live="polite">Rakete auf {position}</p>
    </section>
    {!landed&&<><fieldset><legend className="mb-2">Wähle deinen nächsten Sprung.</legend>
      <div className="grid grid-cols-3 gap-2">{flight.jumps.map(jump=><button type="button" key={jump}
        aria-label={`Sprung ${signed(jump)}`} disabled={position+jump<flight.low||position+jump>flight.high}
        className="min-h-12 rounded-xl bg-sky-light font-bold text-night disabled:opacity-40"
        onClick={()=>{setRoute([...route,position+jump]);setFeedback("");}}>{signed(jump)}</button>)}</div></fieldset>
      <button type="button" disabled={!route.length} className="min-h-11 underline disabled:opacity-40"
        onClick={()=>{setRoute(route.slice(0,-1));setFeedback("");}}>Letzten Sprung zurücknehmen</button>
      <Button tone="sun" onClick={check}>Landung prüfen</Button></>}
    {route.length>0&&<p className="break-words">Dein Flugweg: {[flight.start,...route].join(" → ")}</p>}
    <p role="status">{feedback}</p>
    {landed&&<Button ref={continueButton} tone="sun" onClick={()=>{
      if(index+1===FLIGHTS){end();return;}
      const next=index+1;setIndex(next);setFlight(rocketFlight(next));setRoute([]);setFeedback("");setLanded(false);
    }}>{index+1===FLIGHTS?"Runde abschließen":"Nächster Flug"}</Button>}
    {(!landed||index+1<FLIGHTS)&&<button type="button" className="min-h-11 underline" onClick={end}>Runde beenden</button>}
  </main>;
}
