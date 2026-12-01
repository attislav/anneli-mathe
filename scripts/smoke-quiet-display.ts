import assert from "node:assert/strict";
import { activeProfileId, addProfile, emptyState, importAsNewProfile, readSave, switchProfile, updateSettings } from "../src/game/state";
import { exportCode, parseCode } from "../src/game/transfer";

async function checkQuietDisplay() {
  const values = new Map<string,string>();
  const storage = {
    getItem: (key:string) => values.get(key) ?? null,
    setItem: (key:string,value:string) => values.set(key,value),
  };
  Object.defineProperty(globalThis,"window",{value:{localStorage:storage,sessionStorage:storage}});
  const old = emptyState();
  const { quietDisplay: defaultQuiet, ...previousSettings } = old.settings;
  assert.equal(defaultQuiet,false);
  storage.setItem("sternenpfad.v1",JSON.stringify({
    ...old, profile:{name:"Mila",pet:"funkel",petName:"Pip"},coins:42,settings:previousSettings,
  }));
  const main = activeProfileId();
  assert.equal(readSave().settings.quietDisplay,false);
  updateSettings({quietDisplay:true});
  const imported = await parseCode(await exportCode());
  assert.equal(imported?.settings?.quietDisplay,true);
  assert.equal(imported?.coins,42);
  addProfile();
  assert.equal(readSave().settings.quietDisplay,false);
  importAsNewProfile(imported!);
  assert.equal(readSave().settings.quietDisplay,true);
  updateSettings({quietDisplay:false});
  switchProfile(main);
  assert.equal(readSave().settings.quietDisplay,true);
  console.log("Ruhige Darstellung: ältere Spielstände, getrennte Kinder und Geräteübertragung geprüft.");
}

void checkQuietDisplay();
