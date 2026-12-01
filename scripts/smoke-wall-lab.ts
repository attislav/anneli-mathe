import assert from "node:assert/strict";
import {wallLab,wallRows,changeBrick,affectedMiddle,type BaseRow} from "../src/game/wallLab";
import {makeLabTask} from "../src/game/lab";
import {findNode} from "../src/game/worlds";
assert.equal(makeLabTask("wallLab").skillId,"mauerAendern");
assert.ok(findNode("strand-13",2)?.node.skills.includes("mauerAendern"));
for(let a=0;a<8;a++)for(let b=0;b<8;b++)for(let c=0;c<8;c++){
  const base:BaseRow=[a,b,c];
  const before=wallRows(base);
  assert.equal(before.top,a+2*b+c);
  for(const place of [0,1,2] as const)for(const delta of [-2,-1,1,2,3]){
    if(base[place]+delta<0)continue;
    const updated=changeBrick(base,{place,delta});
    const after=wallRows(updated);
    assert.deepEqual(affectedMiddle(place),before.middle.map((n,i)=>n!==after.middle[i]));
    assert.equal(after.top-before.top,delta*(place===1?2:1));
    assert.deepEqual(base,[a,b,c]);
  }
}
const counts=new Set<number>();
for(const level of [1,2,3,4,5] as const)for(let i=0;i<200;i++){
  const t=wallLab(level);
  assert.notDeepEqual(t.base,t.transfer);
  const hits=t.cards.filter(card=>wallRows(changeBrick(t.transfer,card)).top===t.target);
  assert.ok(hits.length>0&&hits.length<t.cards.length);
  assert.equal(new Set(t.cards.map(c=>c.place+"-"+c.delta)).size,t.cards.length);
  counts.add(hits.length);
  for(const place of [0,1,2] as const)for(const delta of t.deltas){
    const changed=changeBrick(t.base,{place,delta});
    assert.ok(changed.every(x=>x>=0)&&wallRows(changed).top<=100);
  }
}
assert.deepEqual(counts,new Set([1,2,3]));
console.log("Mauer-Forscher: alle drei Änderungsstellen, Rand und Mitte, negative Schritte, vollständige Baukartenauswahl und Pfadeinstieg geprüft.");
