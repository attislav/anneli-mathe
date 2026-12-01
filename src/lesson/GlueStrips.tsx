import {useState} from "react";
import {extensionIssue,glueIssue,stripLayout} from "@/game/glueStrips";
import type {GlueTask} from "@/game/types";
import {Button} from "@/ui/Button";
import type {FormatProps} from "./formats";

const letters=["A","B","C"];
function BandPicture({lengths,starts,selected}:{lengths:number[];starts:number[];selected:number[]}){
  const max=starts.at(-1)!+lengths.at(-1)!,unit=13;
  return <figure className="rounded-xl bg-white p-2"><figcaption className="font-bold">Klebeband im Modell · jedes Kästchen ist 1 cm lang</figcaption>
    <svg role="img" aria-label={lengths.map((n,i)=>"Streifen "+letters[i]+": Start bei "+starts[i]+" cm, Länge "+n+" cm").join(". ")}
      className="w-full" viewBox={"0 0 "+(max*unit+34)+" "+(lengths.length*22+40)}>
      {lengths.map((length,i)=><g key={i} transform={"translate("+(19+starts[i]*unit)+" "+(5+i*22)+")"}>
        <rect width={length*unit} height="16" stroke="#30455b" fill={["#a0d4ef","#f5cc7d","#c0dfa3"][i]}/>
        <text x="-5" y="12" fontSize="12" textAnchor="end">{letters[i]}</text>
        {Array.from({length:length-1},(_,j)=><path key={j} d={"M"+(j+1)*unit+" 0v16"} stroke="#546477" strokeWidth="0.8"/>)}
      </g>)}
      {selected.map(n=><rect key={n} x={19+n*unit} y={lengths.length*22+3} width={unit-1} height="8" fill="#584293"/>)}
      {Array.from({length:max+1},(_,n)=>n).filter(n=>n%5===0).map(n=><text key={n} x={19+n*unit} y={lengths.length*22+27} fontSize="12" textAnchor="middle">{n}</text>)}
    </svg>
  </figure>;
}
export function GlueStrips({task,status,onAnswer}:FormatProps<GlueTask>){
  const [joints,setJoints]=useState<number[]>(()=>task.lengths.slice(1).map(()=>0));
  const [marked,setMarked]=useState<number[]>([]),[length,setLength]=useState(""),[extra,setExtra]=useState("");
  const [second,setSecond]=useState(false);
  const done=status==="right"||status==="reveal",locked=status!=="ask";
  const shown=done?joints.map(n=>n||1):joints;
  const {starts,end,double}=stripLayout(task.lengths,shown);
  const candidates=[...new Set(starts.slice(1).flatMap((start,i)=>
    Array.from({length:shown[i]+4},(_,j)=>start-2+j).filter(n=>n>=0&&n<end)))].sort((a,b)=>a-b);
  function check(){
    if(locked)return;
    const issue=second?extensionIssue(task,extra):glueIssue(task,joints,marked,length);
    if(issue)onAnswer(false,issue);
    else if(second)onAnswer(true);
    else setSecond(true);
  }
  return <section className="grid gap-3">
    <p>{task.lengths.map((n,i)=>"Streifen "+letters[i]+": "+n+" cm").join(" · ")}</p>
    {!second&&!done&&task.lengths.slice(1).map((_,i)=><fieldset key={i} disabled={locked}><legend>Wie weit schiebst du {letters[i+1]} über das Ende von {letters[i]}?</legend>
      {Array.from({length:task.maxGlue},(_,j)=>j+1).map(n=><button type="button" key={n} aria-label={letters[i]+" und "+letters[i+1]+": "+n+" cm"}
        aria-pressed={joints[i]===n} className={"m-1 rounded-xl border p-2 "+(joints[i]===n?"bg-grape text-white":"bg-white")}
        onClick={()=>{if(joints[i]!==n){setJoints(joints.map((v,j)=>j===i?n:v));setMarked([]);setLength("");}}}>{n} cm</button>)}</fieldset>)}
    <BandPicture lengths={task.lengths} starts={starts} selected={done||second?double:marked}/>
    {!second&&!done&&<>{joints.every(n=>n>0)&&<fieldset disabled={locked}><legend>Markiere an den Klebestellen alle Zentimeterstücke mit zwei Papierlagen.</legend>
      <div className="flex flex-wrap gap-1">{candidates.map(n=><button type="button" key={n} aria-label={"Stück von "+n+" bis "+(n+1)+" cm"} aria-pressed={marked.includes(n)}
        className={"min-h-11 rounded border px-2 "+(marked.includes(n)?"bg-grape text-white":"bg-white")} onClick={()=>setMarked(marked.includes(n)?marked.filter(v=>v!==n):[...marked,n])}>{n}–{n+1}</button>)}</div></fieldset>}
      <label>Wie lang ist das ganze Band? <input aria-label="Bandlänge" disabled={locked} inputMode="numeric" value={length} onChange={e=>setLength(e.target.value)} className="w-16 rounded border p-1"/> cm</label></>}
    {(second||done)&&<><p className="rounded-xl bg-sky-light p-2">Dein Band: {task.lengths.join(" + ")} − {shown.join(" − ")} = <b>{end} cm</b>.</p>
      <p>Verlängere dieses Band auf <strong>{end+task.extension} cm</strong>. Der neue Streifen soll {task.nextGlue} cm auf dem alten Band liegen.</p>
      {done?<p role="status">Für {task.extension} cm zusätzliche Länge und {task.nextGlue} cm Klebestelle brauchst du einen <b>{task.extension+task.nextGlue} cm</b> langen neuen Streifen.</p>:
        <label>Länge des neuen Streifens <input aria-label="Neuer Streifen" disabled={locked} inputMode="numeric" value={extra} onChange={e=>setExtra(e.target.value)} className="w-16 rounded border p-1"/> cm</label>}</>}
    {!done&&<Button disabled={locked||(second?!extra:joints.includes(0)||!length||!marked.length)} onClick={check}>{second?"Verlängerung prüfen":"Band prüfen"}</Button>}
  </section>;
}
