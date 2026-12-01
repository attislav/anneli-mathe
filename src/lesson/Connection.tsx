import {useState} from "react";
import {busTime} from "@/game/busTable";
import {changedPlanIssue,firstPlanIssue,possibleBuses,waitingMinutes,type Ticket,type Trip} from "@/game/connection";
import type {ConnectionTask} from "@/game/types";
import {Button} from "@/ui/Button";
import {WordHelp} from "./WordHelp";
import type {FormatProps} from "./formats";

function Timetable({name,from,to,trips,selected,disabled,onSelect,late}:{name:string;from:string;to:string;trips:Trip[];
  selected:number|null;disabled:boolean;onSelect:(index:number)=>void;late?:{train:number;delay:number}}){
  return <table className="w-full border-separate border-spacing-y-1 text-center">
    <caption className="font-bold">{name} · {from} → {to}</caption>
    <thead><tr><th scope="col">Fahrt</th><th scope="col">Abfahrt</th><th scope="col">Ankunft</th></tr></thead>
    <tbody>{trips.map((trip,index)=><tr key={index} className={selected===index?"bg-grape-light":"bg-sky-light"}>
      <th scope="row"><button type="button" className="min-h-11 w-full rounded border px-2" aria-pressed={selected===index}
        disabled={disabled} onClick={()=>onSelect(index)}>{name} {index+1}</button></th>
      <td>{busTime(trip.leave)}</td>
      <td>{late?.train===index?<><s>{busTime(trip.arrive)}</s> <strong>{busTime(trip.arrive+late.delay)}</strong></>:busTime(trip.arrive)}</td>
    </tr>)}</tbody>
  </table>;
}

export function Connection({task,status,onAnswer}:FormatProps<ConnectionTask>){
  const [train,setTrain]=useState<number|null>(null);
  const [bus,setBus]=useState<number|null>(null);
  const [wait,setWait]=useState("");
  const [ticket,setTicket]=useState<Ticket|null>(null);
  const [prediction,setPrediction]=useState<boolean|null>(null);
  const [alternative,setAlternative]=useState<number|null>(null);
  const done=status==="right"||status==="reveal";
  const locked=status!=="ask";
  const chosen=ticket??{train:0,bus:possibleBuses(task,0)[0]};
  const options=possibleBuses(task,chosen.train,task.delay);
  const finalBus=options.includes(alternative??-1)?alternative!:options[0]??-1;
  const ready=task.trains[chosen.train].arrive+task.delay+task.walk;

  function submit(){
    if(locked)return;
    if(!ticket){
      if(train===null||bus===null)return;
      const proposed={train,bus};
      const issue=firstPlanIssue(task,proposed,wait);
      if(issue)onAnswer(false,issue);
      else setTicket(proposed);
    }else if(prediction!==null&&alternative!==null){
      const issue=changedPlanIssue(task,ticket,prediction,alternative);
      onAnswer(!issue,issue??undefined);
    }
  }

  return <section className="grid gap-3">
    <p>Am Bahnhof brauchst du <strong>{task.walk} Minuten</strong> vom Gleis zur Bushaltestelle. Kommst du genau zur Abfahrt an, kannst du noch einsteigen.</p>
    <Timetable name="Zug" from="Dorf" to="Bahnhof" trips={task.trains}
      selected={done?chosen.train:train} disabled={locked||!!ticket} onSelect={index=>{setTrain(index);setWait("");}}
      late={ticket||done?{train:chosen.train,delay:task.delay}:undefined}/>
    {ticket||done?<div className="rounded-xl bg-grape-light p-3">
      <strong>{ticket?"Dein erster Plan":"Ein möglicher erster Plan"}</strong>
      <p>Zug {chosen.train+1}, dann Bus {chosen.bus+1}. Nach dem Weg bleiben {waitingMinutes(task,chosen)} Minuten bis zur Abfahrt.</p>
      <p>Unterwegs hat dein Zug <strong>{task.delay} Minuten Verspätung</strong>. Die Busse fahren nach Plan.</p>
      <WordHelp text="Verspätung"/>
    </div>:null}
    <Timetable name="Bus" from="Bahnhof" to={task.destination} trips={task.buses}
      selected={done?finalBus:ticket?alternative:bus} disabled={locked}
      onSelect={index=>{if(ticket)setAlternative(index);else {setBus(index);setWait("");}}}/>
    {done?<div className="rounded-xl bg-leaf-light p-3" role="status">
      <strong>{status==="right"?"Dein neuer Plan":"So geht es weiter"}</strong>
      <p>Nach der Verspätung bist du um {busTime(ready)} Uhr an der Haltestelle.
        {" "}Deinen ersten Bus {options.includes(chosen.bus)?"erreichst du noch.":"verpasst du."}</p>
      <p>{finalBus<0?"Mit diesen Bussen kommst du nicht mehr rechtzeitig an.":
        `Mit Bus ${finalBus+1} kommst du um ${busTime(task.buses[finalBus].arrive)} Uhr am Ziel an.`}</p>
    </div>:<>
      {!ticket?<label>Wie viele Minuten wartest du nach dem Fußweg auf deinen Bus?
        <input aria-label="Wartezeit in Minuten" inputMode="numeric" value={wait} disabled={locked}
          onChange={event=>setWait(event.target.value)} className="ml-2 w-20 rounded border p-2"/></label>:<>
        <fieldset><legend>Erreichst du deinen zuerst geplanten Bus noch?</legend>
          {[true,false].map(value=><button type="button" key={String(value)} aria-pressed={prediction===value} disabled={locked}
            className={"mr-2 min-h-11 rounded-lg border px-3 "+(prediction===value?"bg-grape-light":"bg-white")}
            onClick={()=>setPrediction(value)}>{value?"Ja":"Nein"}</button>)}
        </fieldset>
        <p>Wähle oben einen Bus für die verspätete Fahrt oder:</p>
        <button type="button" disabled={locked} aria-pressed={alternative===-1} onClick={()=>setAlternative(-1)}
          className={"min-h-11 rounded-lg border "+(alternative===-1?"bg-grape-light":"bg-white")}>Kein Bus passt mehr</button>
      </>}
      <Button onClick={submit} disabled={locked||(!ticket?(train===null||bus===null||!wait):(prediction===null||alternative===null))}>
        {ticket?"Anschluss prüfen":"Ersten Plan prüfen"}
      </Button>
    </>}
  </section>;
}
