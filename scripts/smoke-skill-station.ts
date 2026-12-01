import assert from "node:assert/strict";
import {renderToStaticMarkup} from "react-dom/server";
import {createElement} from "react";
import {emptyState,isNodeOpen} from "../src/game/state";
import {gradeWorlds,findNode} from "../src/game/worlds";
import {LAB_TOPICS} from "../src/game/lab";
import {LAB_TOPIC_IDS} from "../src/game/schoolSelection";
import {pathMatch} from "../src/game/skillStation";
import {Coverage} from "../src/screens/SkillStation";

for(const grade of [2,3] as const){
  const save={...emptyState(),grade};
  let included=0;
  for(const id of LAB_TOPIC_IDS){
    const skill=LAB_TOPICS[id].skillId;
    const matches=gradeWorlds(grade).flatMap(world=>world.nodes.map((node,index)=>({node,index,world}))).filter(item=>item.node.skills.includes(skill)&&item.node.kind!=="chest");
    const result=pathMatch(skill,grade,save);
    assert.equal(!!result,matches.length>0);
    if(!result)continue;
    included++;
    assert.equal(!!result.href,matches.some(item=>isNodeOpen(save,item.world,item.index)));
    assert.ok(matches.some(item=>item.world.name===result.world && item.node.title===result.station));
    if(result.href){
      const params=new URL(result.href,"https://school.test").searchParams;
      const item=findNode(params.get("n")!,grade)!;
      assert.ok(item.node.skills.includes(skill) && isNodeOpen(save,item.world,item.index));
    }
    assert.equal(pathMatch(skill,grade,{...save,grade:grade===2?3:2})!.href,null);
  }
  const html=renderToStaticMarkup(createElement(Coverage,{save}));
  assert.ok(html.includes(included+" von "+LAB_TOPIC_IDS.length));
}
const saved=emptyState();
assert.ok(pathMatch("freunde10",2,saved)?.href);
assert.equal(pathMatch("geldZaehlen",2,saved)?.href,null);
assert.equal(pathMatch("mystery",2,saved),null);
console.log("Alle Laborthemen, Klassen, Pfadstationen und Freigabegrenzen sowie die dynamischen Summen geprüft.");
