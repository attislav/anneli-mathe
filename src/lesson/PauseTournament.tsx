import {useState} from "react";
import {pairTeams,pairName,eventTime,finalOpponent,TournamentRound} from "@/game/pauseTournament";
import {Button} from "@/ui/Button";

export function TournamentNote({round}:{round:TournamentRound}){
  const {event,rows,firstOnField}=round;
  const second=firstOnField===null?null:rows[2].find(pair=>pair!==firstOnField)!;
  return <section className="grid gap-2 rounded-xl bg-sky-light p-3" aria-label="Turnierplan">
    <h3 className="font-bold">{firstOnField===null?"Euer Turnierplan":"Euer ursprünglicher Turnierplan"}</h3>
    <table className="w-full table-fixed text-center text-sm"><thead><tr><th>Runde</th><th>Feld 1</th><th>Feld 2</th></tr></thead>
      <tbody>{rows.map((row,i)=><tr key={i}><th scope="row">{i+1}</th>{row.map((pair,j)=><td key={j} className="border-t py-2">{pairName(event,pair)}</td>)}</tr>)}</tbody></table>
    {firstOnField!==null&&second!==null&&<div className="rounded-lg bg-white p-2"><h4 className="font-bold">Änderung für Runde 3: Beide Spiele auf Feld 1</h4>
      <p>{eventTime(event.start)} Uhr · {pairName(event,firstOnField)}</p><p>{eventTime(event.start+event.duration)} Uhr · {pairName(event,second)}</p>
      <p>Die {event.teams[event.focus]} treffen auf die {event.teams[finalOpponent(event,rows[2])]}.</p>
    </div>}
    {round.revealed.size>0&&<p className="text-sm">Mit Beispielhilfe bei Aufgabe {[...round.revealed].join(", ")}.</p>}
  </section>;
}
export function TournamentWork({round,refresh}:{round:TournamentRound;refresh:()=>void}){
  const {task,status,number}=round.state,{event}=round;
  const [choices,setChoices]=useState<number[]>(()=>number===1?[-1,-1]:[-1,-1,-1,-1]);
  const [scout,setScout]=useState<number|null>(null);
  const [first,setFirst]=useState<number|null>(null),[opponent,setOpponent]=useState<number|null>(null);
  const [booking,setBooking]=useState(false),[lookupHint,setLookupHint]=useState("");
  const [hour,setHour]=useState(""),[minute,setMinute]=useState("");
  const done=status==="right"||status==="reveal",locked=status!=="ask";
  const displayed=number===2?[...round.rows[0],...choices]:choices;
  const seen=scout===null?[]:[...new Set(displayed.filter(p=>p>=0&&pairTeams[p].includes(scout)).map(p=>pairTeams[p].find(t=>t!==scout)!))];
  function check(){
    if(locked)return;
    if(number===3&&!booking){
      if(first===null||opponent===null)return;
      if(opponent!==finalOpponent(event,round.rows[2])){setLookupHint("Suche die "+event.teams[event.focus]+" in Runde 3. Wer steht am selben Feld?");return;}
      setBooking(true);setLookupHint("");return;
    }
    if(number===1)round.submit(task.id,{step:1,row:choices});
    else if(number===2)round.submit(task.id,{step:2,remaining:[choices.slice(0,2),choices.slice(2)]});
    else if(first!==null&&opponent!==null)round.submit(task.id,{step:3,first,opponent,hour,minute});
    refresh();
  }
  if(done)return <TournamentNote round={round}/>;
  return <section className="grid gap-3">
    {round.rows.length>0&&<TournamentNote round={round}/>}
    {number<3?<><p>Vier Teams, zwei Felder. In jeder Runde spielen alle Teams gleichzeitig. Am Ende soll jedes Team einmal gegen jedes andere gespielt haben.</p>
      <div className="grid gap-2">{(number===1?[1]:[2,3]).map((row,idx)=><fieldset key={row} disabled={locked} className="rounded-xl border bg-white p-2">
        <legend className="font-bold">Runde {row}</legend><div className="grid gap-2 sm:grid-cols-2">{[0,1].map(col=>{
          const index=idx*2+col,label="Runde "+row+", Feld "+(col+1);
          return <label key={col} className="grid gap-1">Feld {col+1}<select aria-label={label} value={choices[index]}
            className="min-h-11 w-full rounded border" onChange={e=>setChoices(choices.map((p,j)=>j===index?Number(e.target.value):p))}>
            <option value={-1}>Begegnung wählen</option>{pairTeams.map((_,pair)=><option key={pair} value={pair}>{pairName(event,pair)}</option>)}
          </select></label>;
        })}</div></fieldset>)}</div>
      {number===2&&<details className="rounded-xl bg-grape-light p-2"><summary className="cursor-pointer">Die Spiele eines Teams untersuchen</summary>
        <div className="flex flex-wrap gap-1">{event.teams.map((team,i)=><button type="button" key={team} aria-pressed={scout===i}
          className={"rounded border p-2 "+(scout===i?"bg-grape text-white":"bg-white")} onClick={()=>setScout(i)}>{team}</button>)}</div>
        {scout!==null&&<p role="status">Für die {event.teams[scout]} bisher eingetragen: {seen.map(i=>event.teams[i]).join(", ")||"noch kein Gegner"}.</p>}
      </details>}
    </>:<><p>In der letzten Runde schließt Feld 2. Die beiden Begegnungen bleiben bestehen. Auf Feld 1 spielen sie jetzt <strong>nacheinander</strong>.</p>
      <fieldset disabled={locked||booking}><legend>Welches Spiel beginnt um {eventTime(event.start)} Uhr?</legend>
        {round.rows[2].map(pair=><button type="button" key={pair} aria-pressed={first===pair} onClick={()=>setFirst(pair)}
          className={"m-1 rounded-xl border p-2 "+(first===pair?"bg-grape text-white":"bg-white")}>{pairName(event,pair)}</button>)}</fieldset>
      {first!==null&&<p>Danach spielen {pairName(event,round.rows[2].find(p=>p!==first)!)}.</p>}
      {booking&&<><p>Ein Spiel dauert {event.duration} Minuten. Wann beginnt das zweite Spiel, wenn es sofort weitergeht?</p>
      <div className="flex items-center gap-1">{[{label:"Stunde",value:hour,change:setHour},{label:"Minute",value:minute,change:setMinute}].map(({label,value,change})=>
        <label key={label} className="grid text-sm">{label}<input aria-label={label} inputMode="numeric" maxLength={2}
          disabled={locked} value={value} className="w-16 rounded border p-2" onChange={e=>change(e.target.value)}/></label>)}</div></>}
      <fieldset disabled={locked||booking}><legend>Gegen wen spielen die {event.teams[event.focus]} in dieser letzten Runde?</legend>
        {event.teams.map((team,i)=>i===event.focus?null:<button type="button" key={team} aria-pressed={opponent===i}
          className={"m-1 rounded-xl border p-2 "+(opponent===i?"bg-grape text-white":"bg-white")} onClick={()=>setOpponent(i)}>{team}</button>)}</fieldset>
      {lookupHint&&<p role="status">{lookupHint}</p>}
    </>}
    <Button disabled={locked||(number<3?choices.includes(-1):first===null||opponent===null||(booking&&(!hour||!minute)))} onClick={check}>
      {number===1?"Erste Runde festlegen":number===2?"Turnierplan prüfen":booking?"Neue Uhrzeit prüfen":"Begegnungen bestätigen"}</Button>
  </section>;
}
