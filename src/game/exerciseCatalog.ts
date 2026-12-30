import { TRAINING_MODULES } from "@/data/training/modules";
import { LAB_TOPICS } from "./lab";
import { findLabTopics, normalizeSearch } from "./labSearch";
import { pathSkillHref, pathTopics } from "./pathPractice";
import { LAB_TOPIC_IDS } from "./schoolSelection";
import { topicHref } from "./topicLink";
import { gradeWorlds, type Grade } from "./worlds";

export const filters = ["Alle", "Klasse 2", "Klasse 3", "Kopfrechnen"] as const;
export type Filter = typeof filters[number];
type Entry = { title: string; href: string; variants: { title: string; href: string }[] };
type Group = { id: string; title: string; subtitle: string; entries: Entry[] };

export function exerciseCatalog(query = "", filter: Filter = "Alle") {
  const groups: Group[] = [];
  const search = normalizeSearch(query);
  const terms = search.split(" ");
  const labHits = new Set(search ? findLabTopics(search) : LAB_TOPIC_IDS);
  const seen = new Set<string>();
  const grades: Grade[] = filter === "Alle" ? [2,3] : filter === "Klasse 2" ? [2] : filter === "Klasse 3" ? [3] : [];
  for (const grade of grades) {
    const worlds = gradeWorlds(grade);
    const matches = new Set(pathTopics(grade,search).flatMap(group=>group.topics.map(topic=>topic.id)));
    for (const group of pathTopics(grade)) {
      const world = worlds.find(item=>item.id===group.world)!;
      const title = grade===3 ? "Rechnen und Sachaufgaben" : world.id==="detektiv" ? "Daten, Rätsel und Sachaufgaben" : world.tagline;
      const entries: Entry[] = [];
      for (const topic of group.topics) {
        if (seen.has(topic.id)) continue;
        const variants = LAB_TOPIC_IDS.filter(id=>LAB_TOPICS[id].skillId===topic.id && labHits.has(id))
          .map(id=>({title:LAB_TOPICS[id].title,href:topicHref(id)}));
        if (!matches.has(topic.id) && !variants.length && !normalizeSearch(title).includes(search)) continue;
        seen.add(topic.id);
        entries.push({title:topic.title,href:pathSkillHref(topic.id)+"&klasse="+grade,variants});
      }
      if (entries.length) groups.push({id:grade+"-"+world.id,title,subtitle:"Klasse "+grade+" · "+world.name,entries});
    }
  }
  if (filter==="Alle" || filter==="Kopfrechnen") {
    const entries = TRAINING_MODULES.filter(mod=>{
      const text=normalizeSearch(["Kopfrechnen",mod.title,mod.range,mod.summary,...mod.tricks.map(t=>t.title)].join(" "));
      return terms.every(term=>text.includes(term));
    }).map(mod=>({title:mod.title,href:"/training/"+mod.id+"/",variants:[]}));
    if(entries.length) groups.unshift({id:"training",title:"Kopfrechnen",subtitle:"Rechentricks und Trainingsrunden",entries});
  }
  return groups;
}
