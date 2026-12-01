import { useState } from "react";
import { boundHint, boundLabel, boundSentence, quantityFits } from "@/game/boundWords";
import type { BoundWordTask } from "@/game/types";
import { Button } from "@/ui/Button";
import { WordHelp } from "./WordHelp";
import type { FormatProps } from "./formats";

export function BoundWords({task,status,onAnswer}:FormatProps<BoundWordTask>) {
  const [selected,setSelected]=useState<number[]>([]);
  const [changed,setChanged]=useState(false);
  const [includesLimit,setIncludesLimit]=useState<boolean|null>(null);
  const next={...task.rule,inclusive:!task.rule.inclusive};
  const rule=changed?next:task.rule;
  const locked=status!=="ask";
  function check(){
    if(locked)return;
    const hint=boundHint(task.cards,selected,rule);
    if(hint)onAnswer(false,hint);
    else if(!changed)setChanged(true);
    else if(includesLimit!==rule.inclusive)onAnswer(false,`Schau auf die Karte ${rule.limit}. Ist sie nach der Änderung ausgewählt?`);
    else onAnswer(true);
  }
  if(status==="right" || status==="reveal")return <div className="grid gap-2 rounded-xl bg-leaf-light p-3">
    {[task.rule,next].map(r=><p key={String(r.inclusive)}><strong>{boundSentence(task.scene,r)}</strong><br/>
      Passende Karten: {task.cards.filter(n=>quantityFits(n,r)).join(", ")}</p>)}
    <p>Nur die Karte {rule.limit} wechselt.</p>
  </div>;
  return <section className="grid gap-3">
    {changed && <div className="rounded-xl bg-sun-light p-3">
      <p>Jetzt steht <strong>{boundLabel(next)}</strong> anstelle von <strong>{boundLabel(task.rule)}</strong>.</p>
      <p className="font-bold">{boundSentence(task.scene,next)}</p>
      <p>Ändere deine vorherige Auswahl.</p>
      <WordHelp text={boundSentence(task.scene,next)}/>
    </div>}
    <fieldset disabled={locked}><legend className="font-bold">Alle passenden Karten antippen</legend>
      <div className="mt-1 flex flex-wrap gap-2">{task.cards.map(n=>
        <button type="button" className={"min-h-12 min-w-12 rounded-xl border-2 px-2 font-bold "+(selected.includes(n)?"border-grape bg-grape text-white":"bg-white")}
          key={n} aria-label={`Karte ${n}`} aria-pressed={selected.includes(n)}
          onClick={()=>setSelected(selected.includes(n)?selected.filter(v=>v!==n):[...selected,n])}>{n}</button>)}</div>
    </fieldset>
    {changed && <fieldset disabled={locked}><legend>Was ist mit der Karte {rule.limit} passiert?</legend>
      <div className="flex flex-wrap gap-2">{[true,false].map(includes=><button type="button" key={String(includes)}
        className={"min-h-11 rounded-xl border px-3 "+(includesLimit===includes?"bg-grape-light":"bg-white")}
        aria-pressed={includesLimit===includes} onClick={()=>setIncludesLimit(includes)}>
        {includes?"Sie gehört jetzt dazu.":"Sie fällt jetzt weg."}</button>)}</div>
    </fieldset>}
    <Button disabled={locked || !selected.length || (changed && includesLimit===null)} onClick={check}>Karten prüfen</Button>
  </section>;
}
