import {currentNode,isNodeDone,isNodeOpen,nodeStars,tierOpen,worldGate,type SaveState} from "./state";
import {gradeWorlds} from "./worlds";
import type {Tier} from "./adaptive";

export function pathStart(save:SaveState){
  const current=currentNode(save);
  const worlds=gradeWorlds(save.grade);
  if(current){
    const begun=worlds.some(world=>world.nodes.some(node=>isNodeDone(save,node)||(save.nodes[node.id]?.plays??0)>0));
    return {current,description:current.world.name+" · "+current.node.title,
      label:current.node.kind==="chest"?"Zur Schatzkiste":begun?"Weiterlernen":"Lernpfad starten",
      href:current.node.kind==="chest"?null:"/lektion/?n="+current.node.id+"&t=0"};
  }
  for(const world of worlds){
    const gate=worldGate(save,world);
    if(gate.open||gate.reason!=="stars")continue;
    for(const previous of worlds)for(const [index,node] of previous.nodes.entries()){
      if(node.kind!=="lesson"||!isNodeOpen(save,previous,index))continue;
      const stars=nodeStars(save,node.id);
      const tier=([0,1,2] as Tier[]).find(t=>tierOpen(save,node.id,t)&&stars[t]<3);
      if(tier!==undefined)return {current:null,label:"Sterne sammeln",href:"/lektion/?n="+node.id+"&t="+tier,
        description:"Für "+world.name+" fehlen noch "+gate.missing+" "+(gate.missing===1?"Stern":"Sterne")+". Wiederhole „"+node.title+"“."};
    }
  }
  return {current:null,label:"Frei weiterüben",description:save.grade===3?"Sternen-Expedition abgeschlossen!":"Dein Lernpfad ist geschafft!",href:"/labor/thema/"};
}
