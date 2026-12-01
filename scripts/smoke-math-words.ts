import assert from "node:assert/strict";
import { boundHint, boundWords } from "../src/game/boundWords";
import { wordsIn } from "../src/game/mathWords";

const terms=(s:string)=>wordsIn(s).map(w=>w.term);
assert.deepEqual(terms("Das Fenster ist offen."),[]);
assert.deepEqual(terms("Wie viele Äpfel mehr als Birnen?"),[]);
assert.deepEqual(terms("Ziel ist mindestens 6, aber weniger als 10."),["mindestens","weniger als"]);
assert.deepEqual(terms("Das Wort RESTLICH kommt vor."),[]);
assert.deepEqual(terms("HÖCHSTENS! Höchstens 6."),["höchstens"]);
assert.deepEqual(terms("Uhrzeit: halb drei."),[]);
assert.deepEqual(terms("Komm spätestens um 8:30 Uhr an."),["spätestens"]);
assert.deepEqual(terms("Hälfte".normalize("NFD")),["die Hälfte"]);
for(const level of [1,2,3,4,5] as const) {
  for(let i=0;i<100;i++){
    const task=boundWords(level);
    const {rule,cards}=task;
    const next={...rule,inclusive:!rule.inclusive};
    const all=1<<cards.length;
    for(const current of [rule,next]){
      const expected=cards.filter(n=>{
        const bounds=current.lower?[current.limit+Number(!current.inclusive),current.other??Infinity]
          :[current.other??0,current.limit-Number(!current.inclusive)];
        return n>=bounds[0]&&n<=bounds[1];
      });
      assert.ok(expected.length && expected.length<cards.length);
      for(let mask=0;mask<all;mask++){
        const selected=cards.filter((_,idx)=>Boolean(mask&(1<<idx)));
        assert.equal(boundHint(cards,selected,current)===null,expected.join()===selected.join());
      }
    }
    assert.ok(terms(task.question).length>=1);
  }
}
console.log("Wort-Hilfe, Wortgrenzen und alle Kartenkombinationen bei einfachen und doppelten Grenzen geprüft.");
