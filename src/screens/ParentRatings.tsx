import {foundationSelected,gradeThreeSkills,gradeTwoSkills,ratingSkills,type ParentRating} from "@/game/parentRatings";
import {setFoundationChoice,setParentRating,type SaveState} from "@/game/state";

export function ParentRatingsEditor({owner,save}:{owner:string;save:SaveState}){
  return <details className="rounded-2xl bg-leaf-light p-3">
    <summary className="min-h-11 cursor-pointer font-display text-xl">Meine Einschätzung für {save.profile?.name}</summary>
    <p className="mb-2 text-sm">Was ist deinem Kind vertraut? Was möchtest du mit ihm üben? Deine freiwilligen Angaben fließen in „Für mich üben“ ein. Du kannst sie jederzeit ändern.</p>
    {(save.grade===3?gradeThreeSkills:gradeTwoSkills).map(skill=><label key={skill} className="grid gap-1 border-t py-2 sm:grid-cols-2 sm:items-center">
      {ratingSkills[skill]}
      <select className="min-h-11 rounded-lg border bg-white px-2" value={save.parentRatings[skill]??"unknown"}
        onChange={event=>setParentRating(owner,skill,event.target.value as ParentRating|"unknown")}>
        <option value="unknown">Weiß ich noch nicht</option><option value="familiar">Ist vertraut</option><option value="practice">Möchte ich üben</option>
      </select></label>)}
    {save.grade===3&&<fieldset className="mt-4"><legend className="font-bold">Grundlagen aus Klasse 2 mitüben</legend>
      <p className="text-sm">Aus den angekreuzten Themen kann eine Übung in die persönliche Runde kommen.</p>
      {gradeTwoSkills.map(skill=><label key={skill} className="flex min-h-11 items-center gap-2">
        <input type="checkbox" checked={foundationSelected(save,skill)}
          onChange={event=>setFoundationChoice(owner,skill,event.target.checked)}/>{ratingSkills[skill]}
      </label>)}
    </fieldset>}
  </details>;
}
