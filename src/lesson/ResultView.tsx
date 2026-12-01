"use client";

// Ergebnis einer Lektion: Sterne, Werte, Level-Balken, Truhe zum Antippen.

import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { PASS_SHARE, type Tier } from "@/game/adaptive";
import { petStage } from "@/game/collection";
import { isNodeOpen, type Reward, type SaveState } from "@/game/state";
import { sfx } from "@/game/sound";
import { say } from "@/game/voice";
import { findNode, type PathNode, type World } from "@/game/worlds";
import { ChestArt, StarIcon } from "@/ui/art";
import { Button, LinkButton } from "@/ui/Button";
import { Confetti, useBackdrop } from "@/ui/chrome";
import { BossArt } from "@/ui/Creatures";
import { Pet } from "@/ui/Pet";
import { RewardCards } from "@/ui/RewardCards";
import { lessonHighlight, type LessonExample } from "./recap";
import { ExamplePractice } from "./ExamplePractice";

export type Outcome = {
  stars: number;
  coins: number;
  xp: number;
  firstTry: number;
  done: number;
  rewards: Reward[];
  levelBefore: number;
  levelAfter: { level: number; into: number; need: number };
  bestStreak: number;
  /** Viel zu schnell falsch getippt — geraten statt gerechnet. */
  guessed?: boolean;
  example?: LessonExample;
};

const TITLES = ["", "Geschafft!", "Super gemacht!", "Perfekt!"];

export function ResultView({ outcome, node, world, save, onReplay }: { outcome: Outcome; node: PathNode; world: World; tier: Tier; save: SaveState; onReplay: (easier: boolean) => void }) {
  const [open, setOpen] = useState(false);
  const fund = useRef<HTMLDivElement>(null);
  useEffect(() => { if (open) fund.current?.focus(); }, [open]);
  useBackdrop("#7B4DFF");
  const levelUp = outcome.levelAfter.level > outcome.levelBefore;
  const highlight = lessonHighlight(outcome.rewards, outcome.coins);
  const isBoss = node.kind === "boss";

  useEffect(() => {
    void say(isBoss ? "boss" : levelUp ? "levelup" : `result${outcome.stars}`);
  }, [isBoss, levelUp, outcome.stars]);

  if (outcome.stars === 0) return <NotYet outcome={outcome} save={save} node={node} onReplay={onReplay} />;

  return (
    <main className="relative mx-auto flex min-h-dvh max-w-xl flex-col items-center gap-3 overflow-hidden bg-grape px-4 pb-6 pt-6 text-white">
      <Confetti />
      {isBoss ? (
        <div className="flex flex-col items-center">
          <BossArt world={world.id} color={world.boss.color} size={84} mood="dizzy" />
          <h1 className="font-display text-3xl font-semibold">{world.boss.name} ist besiegt!</h1>
        </div>
      ) : (
        <h1 className="font-display text-4xl font-semibold">{TITLES[outcome.stars]}</h1>
      )}

      <div className="flex items-end gap-1.5">
        {[0, 1, 2].map((i) => (
          <div key={i} className="anim-pop" style={{ animationDelay: `${0.15 + i * 0.35}s`, marginBottom: i === 1 ? 18 : 0 }}>
            <StarIcon size={i === 1 ? 88 : 68} empty={i >= outcome.stars} />
          </div>
        ))}
      </div>

      <section className="grid w-full gap-1 rounded-[22px] bg-white p-4 text-ink">
        <h2 className="font-display text-xl font-semibold">{node.title}</h2>
        <p>{outcome.firstTry} von {outcome.done} Aufgaben hast du gleich beim ersten Versuch gelöst.</p>
        {outcome.example && <ExamplePractice example={outcome.example} />}
      </section>

      <details className="w-full">
        <summary className="cursor-pointer py-2 font-bold">Mein Punktestand</summary>
        <p className="mb-1">+{outcome.coins} Münzen · +{outcome.xp} Erfahrung</p>
        <div className="mb-1.5 flex justify-between text-sm font-extrabold">
          <span>{levelUp ? `Level ${outcome.levelAfter.level} erreicht!` : `Level ${outcome.levelAfter.level}`}</span>
          <span>
            {outcome.levelAfter.into} / {outcome.levelAfter.need}
          </span>
        </div>
        <div className="h-3.5 overflow-hidden rounded-full bg-grape-dark">
          <div className="h-full rounded-full bg-sun transition-all duration-700" style={{ width: `${(outcome.levelAfter.into / outcome.levelAfter.need) * 100}%` }} />
        </div>
      {levelUp && save.profile && (
        <div className="anim-pop flex items-center gap-3 rounded-[22px] bg-white/15 px-4 py-2">
          <Pet species={save.profile.pet} stage={petStage(outcome.levelAfter.level)} mood="joy" equipped={save.equipped} size={52} />
          <div className="font-extrabold">
            {save.profile.petName} freut sich mit dir!
            {petStage(outcome.levelAfter.level) > petStage(outcome.levelBefore) && <div className="text-sun">Es ist gewachsen!</div>}
          </div>
        </div>
      )}
      </details>

      <div className="flex w-full flex-1 flex-col items-center justify-center">
        {highlight && !open && (
          <button
            onClick={() => {
              sfx.chest();
              void say("chest");
              setOpen(true);
            }}
            className="flex flex-col items-center gap-2"
          >
            <ChestArt size={120} className="anim-shake" />
            <span className="font-display text-2xl font-semibold">Tippe auf die Truhe!</span>
          </button>
        )}
        <div className="w-full" role="status" aria-atomic="true">
          {highlight && open && <div ref={fund} tabIndex={-1}><RewardCards rewards={[highlight]} /></div>}
        </div>
      </div>

      <div className="flex w-full flex-col gap-3">
        {open && highlight?.kind === "page" && (
          <LinkButton href={`/ausmalen?b=${highlight.id}`} tone="sun">
            Jetzt ausmalen
          </LinkButton>
        )}
        <div className="flex gap-3">
          <Button tone="white" className="w-20 shrink-0" onClick={() => onReplay(false)} aria-label="Nochmal spielen">
            <RotateCcw size={26} strokeWidth={3} className="text-grape" />
          </Button>
          <LinkButton href="/" tone="white" className="flex-1 !text-grape">
            Weiter
          </LinkButton>
        </div>
      </div>
    </main>
  );
}

/** Nicht geschafft: keine Sterne, keine Truhe — freundlich, und gleich etwas leichter nochmal. */
function NotYet({ outcome, save, node, onReplay }: { outcome: Outcome; save: SaveState; node: PathNode; onReplay: (easier: boolean) => void }) {
  const need = Math.ceil(outcome.done * PASS_SHARE);
  // Zweimal hintereinander nicht geschafft → erst die Lektion davor wiederholen.
  const fails = save.nodes[node.id]?.fails ?? 0;
  const prev = fails >= 2 ? previousLesson(node.id,save) : null;
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-center justify-center gap-5 bg-grape px-5 pb-8 pt-8 text-center text-white">
      {save.profile && <Pet species={save.profile.pet} stage={petStage(outcome.levelAfter.level)} mood="think" equipped={save.equipped} size={110} />}
      <h1 className="font-display text-4xl font-semibold">Noch nicht ganz!</h1>
      <div className="flex items-end gap-1.5 opacity-70">
        {[0, 1, 2].map((i) => (
          <StarIcon key={i} size={i === 1 ? 64 : 50} empty />
        ))}
      </div>
      {outcome.guessed ? (
        <p className="text-lg font-extrabold">
          Hui, da wurde ganz schön schnell getippt!
          <br />
          Sterne und Truhe gibt es nur fürs Rechnen, nicht fürs Raten. Lies jede Aufgabe in Ruhe.
        </p>
      ) : (
        <p className="text-lg font-extrabold">
          {outcome.firstTry} von {outcome.done} gleich richtig.
          <br />
          Für Sterne und die Truhe brauchst du mindestens {need}.
        </p>
      )}
      <p className="text-white/85">
        {prev
          ? `Das ist gerade ganz schön schwer. Lass uns erst „${prev.title}“ üben. Danach kannst du hier weiterrechnen.`
          : "Lass uns nochmal üben — diesmal etwas leichter. Wenn du nicht weiterweißt, hilft dir die Glühbirne!"}
      </p>
      <div className="mt-2 flex w-full flex-col gap-3">
        {prev && (
          <LinkButton href={`/lektion?n=${prev.id}&t=0`} tone="sun" className="w-full">
            Erst „{prev.title}“ üben
          </LinkButton>
        )}
        <Button tone={prev ? "white" : "sun"} className={`w-full ${prev ? "!text-grape" : ""}`} onClick={() => onReplay(true)}>
          {prev ? "Hier nochmal probieren" : "Nochmal üben"}
        </Button>
        <LinkButton href="/" tone="white" className="w-full !text-grape">
          Zum Pfad
        </LinkButton>
      </div>
    </main>
  );
}

/** Die letzte richtige Lektion vor diesem Knoten in derselben Welt (keine Truhe, kein Boss). */
function previousLesson(nodeId: string,save: SaveState): PathNode | null {
  const found = findNode(nodeId,save.grade);
  if (!found) return null;
  for (let i = found.index - 1; i >= 0; i--) {
    const n = found.world.nodes[i];
    if (n.kind !== "chest" && n.kind !== "boss" && isNodeOpen(save,found.world,i)) return n;
  }
  return null;
}
