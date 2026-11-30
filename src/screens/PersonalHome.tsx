"use client";

import {useEffect,useState} from "react";
import {PersonalRound} from "@/game/personalPractice";
import type {SaveState} from "@/game/state";
import {PathScreen} from "./PathScreen";
import {LabActivity} from "./LabScreen";

export function PersonalHome({owner,save}:{owner:string;save:SaveState}){
  const [round,setRound]=useState<PersonalRound|null>(null);
  useEffect(()=>()=>round?.close(),[round]);
  function start(){
    const next=PersonalRound.start(owner);
    if(next){round?.close();setRound(next);}
  }
  if(round)return <LabActivity key={round.id} round={round} onReplay={start} onBack={()=>{round.close();setRound(null);}} backLabel="Zurück zum Lernpfad"/>;
  return <PathScreen save={save} onPersonal={start}/>;
}
