"use client";

// Rahmen für Mini-Spiele: Startbildschirm (kostet Münzen, zählt Spielzeit),
// Spiel, Ende mit Punkten und Rekord.

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { activeProfileId, addArcadeSeconds, readSave, recordGame, spendCoins, type SaveState } from "@/game/state";
import { ArcadeClock } from "@/game/arcadeClock";
import { sfx } from "@/game/sound";
import { arcadeSecondsLeft, arcadeTimeLabel, GAME_COST, ROUND_SECONDS } from "@/screens/ArcadeScreen";
import { CoinIcon } from "@/ui/art";
import { Button, LinkButton } from "@/ui/Button";
import { Confetti, useBackdrop } from "@/ui/chrome";

type Props = {
  save: SaveState;
  gameId: string;
  title: string;
  rules: string;
  tone: string;
  elapsed?: boolean;
  children: (finish: (score: number) => void, onScore:(score:number)=>void) => ReactNode;
};

function PlayingGame({renderGame,finish,onScore}:{
  renderGame:Props["children"]; finish:(score:number)=>void; onScore:(score:number)=>void;
}) {
  return <div>{renderGame(finish,onScore)}</div>;
}

export function GameShell({ save, gameId, title, rules, tone, children, elapsed=false }: Props) {
  const [phase, setPhase] = useState<"start" | "play" | "end">("start");
  useBackdrop(tone);
  const [score, setScore] = useState(0);
  const [record, setRecord] = useState(false);
  const [round, setRound] = useState(0);
  const [owner]=useState(activeProfileId);
  const playing=useRef<number|null>(null);
  const clock=useRef<ArcadeClock|null>(null);
  const liveScore=useRef(0);
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const left = arcadeSecondsLeft(save);
  const required = elapsed ? 1 : ROUND_SECONDS;
  const best = save.games[gameId] ?? 0;
  useEffect(() => {
    if (elapsed && phase === "end") resultHeading.current?.focus();
  }, [elapsed, phase]);

  const start = () => {
    if (owner!==activeProfileId() || playing.current!==null) return;
    if (arcadeSecondsLeft(readSave()) < required || !spendCoins(GAME_COST)) {
      sfx.wrong();
      return;
    }
    playing.current=round+1;
    liveScore.current=0;
    if(elapsed)clock.current=new ArcadeClock(owner);
    else addArcadeSeconds(ROUND_SECONDS);
    sfx.coin();
    setRound((r) => r + 1);
    setPhase("play");
  };

  const finish = useCallback((s: number) => {
    if(owner!==activeProfileId()||playing.current!==round)return;
    playing.current=null;
    if(clock.current?.sync())s=liveScore.current;
    clock.current?.sync(Date.now(),true);
    clock.current=null;
    setScore(s);
    setRecord(s > (readSave().games[gameId]??0));
    recordGame(gameId, s);
    sfx.fanfare();
    setPhase("end");
  },[gameId,owner,round]);

  useEffect(()=>{
    const timer=clock.current;
    if(phase!=="play"||!timer)return;
    const tick=()=>{if(timer.sync())finish(liveScore.current);};
    const leaving=()=>{if(timer.pause())finish(liveScore.current);};
    const visibility=()=>{
      if(document.hidden)leaving();
      else {timer.resume();tick();}
    };
    visibility();
    const interval=setInterval(tick,500);
    window.addEventListener("pagehide",leaving);
    window.addEventListener("pageshow",visibility);
    document.addEventListener("visibilitychange",visibility);
    return ()=>{
      clearInterval(interval);
      window.removeEventListener("pagehide",leaving);
      window.removeEventListener("pageshow",visibility);
      document.removeEventListener("visibilitychange",visibility);
      if(clock.current===timer)timer.pause(Date.now(),false);
    };
  },[phase,finish]);

  if (phase === "play") return <PlayingGame key={round} renderGame={children} finish={finish} onScore={s=>{
    if(playing.current!==round||owner!==activeProfileId())return;
    if(clock.current?.sync())finish(liveScore.current);
    else liveScore.current=s;
  }}/>;

  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-center justify-center gap-5 px-5 py-10 text-center text-white" style={{ background: tone }}>
      {phase === "end" && record && <Confetti />}
      <h1 ref={resultHeading} tabIndex={phase === "end" ? -1 : undefined} className="font-display text-4xl font-semibold">{phase === "end" ? (record ? "Neuer Rekord!" : "Gut gespielt!") : title}</h1>
      {phase === "end" ? (
        <div className="font-display text-7xl font-semibold">{score}</div>
      ) : (
        <p className="max-w-sm text-lg text-white/90">{rules}</p>
      )}
      <div className="text-white/85">Rekord: {Math.max(best, phase === "end" ? score : 0)}</div>
      {elapsed && left > 0 && <p id="rocket-time" className="text-white/90">
        Heute hast du noch {arcadeTimeLabel(left)} Spielzeit.
        {left < ROUND_SECONDS && " Dann endet deine Runde automatisch."}
      </p>}
      {left >= required ? (
        <Button tone="sun" className="w-full max-w-sm" aria-describedby={elapsed ? "rocket-time" : undefined} onClick={start} disabled={save.coins < GAME_COST}>
          {phase === "end" ? "Nochmal" : "Spielen"}
          <span className="flex items-center gap-1 text-lg">
            <CoinIcon size={20} /> {GAME_COST} Münzen
          </span>
        </Button>
      ) : (
        <p className="font-extrabold">{left>0?"Für dieses Spiel brauchst du noch eine volle Minute.":"Die Spielzeit für heute ist um. Morgen geht’s weiter!"}</p>
      )}
      {save.coins < GAME_COST && left >= required && <p className="text-white/85">Dir fehlen noch Münzen — die gibt&apos;s auf dem Pfad!</p>}
      <LinkButton href="/spielen" tone="white" className="w-full max-w-sm !text-ink">
        Zur Spielhalle
      </LinkButton>
    </main>
  );
}
