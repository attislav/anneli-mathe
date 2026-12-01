import {useState} from "react";
import {foundationSelected,gradeThreeSkills,gradeTwoSkills,rateableForGrade,type ParentRating} from "@/game/parentRatings";
import {pathTopics} from "@/game/pathPractice";
import {ratingTitle} from "@/game/personalPractice";
import {setFoundationChoice,setParentRating,type SaveState} from "@/game/state";

function MoreRatings({owner,save,featured}:{owner:string;save:SaveState;featured:string[]}){
  const [query,setQuery]=useState("");
  const [selected,setSelected]=useState("");
  const topics=pathTopics(save.grade,query).map(group=>({...group,topics:group.topics.filter(topic=>!featured.includes(topic.id))})).filter(group=>group.topics.length);
  const saved=Object.keys(save.parentRatings).filter(id=>!featured.includes(id)&&rateableForGrade(save.grade,id));
  if(!query && topics.length===0)return null;
  return <details className="mt-3 rounded-xl bg-white p-3">
    <summary className="min-h-11 cursor-pointer py-2 font-bold">Weitere Pfadthemen einschätzen</summary>
    <div className="grid gap-3">
      {saved.length>0&&<div><p className="font-bold">Schon eingeschätzt</p>
        <ul>{saved.map(id=><li key={id}><button className="min-h-11 text-left underline" type="button" onClick={()=>{setQuery("");setSelected(id);}}>
          {ratingTitle(id)} · {save.parentRatings[id]==="practice"?"Möchte ich üben":"Ist vertraut"}</button></li>)}</ul></div>}
      <label className="grid gap-1">Themen suchen
        <input type="search" className="min-h-11 rounded-lg border px-2" value={query} onChange={event=>{setQuery(event.target.value);setSelected("");}}/>
      </label>
      {topics.length ? <label className="grid gap-1">Pfadthema auswählen
        <select value={selected} className="min-h-11 w-full rounded-lg border bg-white px-2" onChange={event=>setSelected(event.target.value)}>
          <option value="">Bitte wählen</option>
          {topics.map(group=><optgroup label={group.name} key={group.world}>{group.topics.map(topic=><option key={topic.id} value={topic.id}>{topic.title}</option>)}</optgroup>)}
        </select></label> : <p role="status">Kein weiteres Pfadthema zu diesem Suchwort.</p>}
      {selected && <label className="grid gap-1 font-bold">Einschätzung für „{ratingTitle(selected)}“
        <select className="min-h-11 rounded-lg border bg-white px-2" value={save.parentRatings[selected]??"unknown"}
          onChange={event=>setParentRating(owner,selected,event.target.value as ParentRating|"unknown",save.grade)}>
          <option value="unknown">Weiß ich noch nicht</option><option value="familiar">Ist vertraut</option><option value="practice">Möchte ich üben</option>
        </select></label>}
    </div>
  </details>;
}

export function ParentRatingsEditor({owner,save}:{owner:string;save:SaveState}){
  return <details className="rounded-2xl bg-leaf-light p-3">
    <summary className="min-h-11 cursor-pointer font-display text-xl">Meine Einschätzung für {save.profile?.name}</summary>
    <p className="mb-2 text-sm">Was ist deinem Kind vertraut? Was möchtest du mit ihm üben? Deine freiwilligen Angaben fließen in „Für mich üben“ ein. Du kannst sie jederzeit ändern.</p>
    {(save.grade===3?gradeThreeSkills:gradeTwoSkills).map(skill=><label key={skill} className="grid gap-1 border-t py-2 sm:grid-cols-2 sm:items-center">
      {ratingTitle(skill)}
      <select className="min-h-11 rounded-lg border bg-white px-2" value={save.parentRatings[skill]??"unknown"}
        onChange={event=>setParentRating(owner,skill,event.target.value as ParentRating|"unknown",save.grade)}>
        <option value="unknown">Weiß ich noch nicht</option><option value="familiar">Ist vertraut</option><option value="practice">Möchte ich üben</option>
      </select></label>)}
    {save.grade===3&&<fieldset className="mt-4"><legend className="font-bold">Grundlagen aus Klasse 2 mitüben</legend>
      <p className="text-sm">Aus den angekreuzten Themen kann eine Übung in die persönliche Runde kommen.</p>
      {gradeTwoSkills.map(skill=><label key={skill} className="flex min-h-11 items-center gap-2">
        <input type="checkbox" checked={foundationSelected(save,skill)}
          onChange={event=>setFoundationChoice(owner,skill,event.target.checked)}/>{ratingTitle(skill)}
      </label>)}
    </fieldset>}
    <MoreRatings key={owner+"-"+save.grade} owner={owner} save={save} featured={save.grade===3?gradeThreeSkills:gradeTwoSkills}/>
  </details>;
}
