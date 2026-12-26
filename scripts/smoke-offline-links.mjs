import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const origin = "https://schule.test";
const absolute = input => new URL(typeof input === "string" ? input : input.url,origin);
const pages = ["/","/labor/thema/","/labor/schulauftrag/","/lektion/","/ich/"];
const records = new Map();
const cache = {
  async addAll(paths) {
    for (const path of paths) await this.put(path,new Response(`HTML ${path}`));
  },
  async put(input,response) { records.set(absolute(input).href,response.clone()); },
  async match(input,options) {
    const url = absolute(input);
    for (const [key,response] of records) {
      if (options?.ignoreSearch ? new URL(key).pathname === url.pathname : key === url.href) return response.clone();
    }
  },
};
const listeners = {};
let network = async () => { throw Error("offline"); };
const template = readFileSync(new URL("./sw-template.js",import.meta.url),"utf8");
runInNewContext(template.replace("__VERSION__","probe").replace("__PRECACHE__",JSON.stringify(pages)).replace("__ART__","[]").replace("__VOICE__","[]").replace("__VOICE_VERSION__","probe"),{
  self:{addEventListener:(type,fn)=>{listeners[type]=fn;},skipWaiting(){},clients:{claim(){}}},
  caches:{open:async()=>cache,keys:async()=>["sternenpfad-probe"],match:(...args)=>cache.match(...args)},
  fetch:(req)=>network(req), Response, URL, setTimeout:(fn)=>setTimeout(fn,20), clearTimeout,
});
for (const stage of ["install","activate"]) {
  let pending;
  listeners[stage]({waitUntil(p){pending=p;}});
  await pending;
}
async function navigate(path) {
  const request = new Request(absolute(path));
  Object.defineProperty(request,"mode",{value:"navigate"});
  const pending = [];
  let result;
  listeners.fetch({request,respondWith(p){result=p;},waitUntil(p){pending.push(p);}});
  const response = await result;
  await Promise.all(pending);
  return response;
}
for (const [path,html] of [
  ["/labor/thema/?k=schriftPlus","/labor/thema/"],
  ["/labor/thema?t=stopwatch","/labor/thema/"],
  ["/labor/schulauftrag?themen=exchange,numberWords","/labor/schulauftrag/"],
  ["/lektion?n=start-1&t=0","/lektion/"],
]) assert.equal(await (await navigate(path)).text(),`HTML ${html}`);
network = async()=>new Response("Wartung",{status:503});
assert.equal(await (await navigate("/labor/thema/")).text(),"HTML /labor/thema/");
assert.equal((await navigate("/unbekannt/")).status,503);
network = async()=>new Response("nicht gefunden",{status:404});
assert.equal((await navigate("/labor/thema/")).status,404);
network = async()=>{throw Error("offline");};
assert.equal(await (await navigate("/labor/thema/?uebersicht=1")).text(),"HTML /labor/thema/");
// Netz antwortet nie: gespeicherte Seite statt endlosem Laden.
network = ()=>new Promise(()=>{});
assert.equal(await (await navigate("/lektion/?n=start-1&t=0")).text(),"HTML /lektion/");
// Nur langsam und nicht gespeichert: auf das Netz warten, nicht die Startseite zeigen.
network = ()=>new Promise(resolve=>setTimeout(()=>resolve(new Response("Quest")),60));
assert.equal(await (await navigate("/quest/")).text(),"Quest");
console.log("Offline: Themen, Aufträge und Pfadlinks mit und ohne Endschrägstrich, Serverfehler, hängendes Netz und intakter Seitencache geprüft.");
