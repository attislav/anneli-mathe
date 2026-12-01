import { isNodeDone, isNodeOpen, type SaveState } from "./state";
import { gradeWorlds, type Grade, type PathNode, type World } from "./worlds";

type Station={world:World;node:PathNode;index:number};
const stationIndex=(grade:Grade)=>{
  const bySkill=new Map<string,Station[]>();
  for(const world of gradeWorlds(grade))world.nodes.forEach((node,index)=>{
    if(node.kind==="chest")return;
    for(const skill of node.skills){
      const stations=bySkill.get(skill)??[];
      stations.push({world,node,index});
      bySkill.set(skill,stations);
    }
  });
  return bySkill;
};
const indexByGrade={2:stationIndex(2),3:stationIndex(3)};
export type PathMatch={grade:Grade;world:string;station:string;href:string|null;open:boolean;done:boolean};

export function pathMatch(skill:string,grade:Grade,save?:SaveState):PathMatch|null {
  const available=indexByGrade[grade].get(skill)??[];
  const ranked=available.map(({world,node,index})=>{
    const active=save?.grade===grade;
    const open=!!active&&isNodeOpen(save,world,index);
    const done=!!active&&isNodeDone(save,node);
    const regular=node.kind==="lesson"||node.kind==="trick";
    return {world,node,open,done,regular};
  }).sort((a,b)=>Number(b.open)-Number(a.open)||Number(b.regular)-Number(a.regular)||
    Number(a.done)-Number(b.done)||a.node.skills.length-b.node.skills.length);
  const match=ranked[0];
  return match?{grade,world:match.world.name,station:match.node.title,done:match.done,open:match.open,
    href:match.open?"/lektion/?n="+encodeURIComponent(match.node.id)+"&t=0":null}:null;
}
