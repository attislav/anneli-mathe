import { useState, type ReactNode } from "react";
import type { LabTopic } from "@/game/lab";
import { topicHref } from "@/game/topicLink";

export function TopicStartLink({ topic, onStart, className, children }: {
  topic: LabTopic; onStart: () => void; className: string; children: ReactNode;
}) {
  return <a href={topicHref(topic)} className={className} onClick={event => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onStart();
  }}>{children}</a>;
}

export function TopicLink({ topic }: { topic: LabTopic }) {
  return <CopyPracticeLink key={topic} href={topicHref(topic)} label="Link zu diesem Thema kopieren" name="Themenlink"/>;
}

export function CopyPracticeLink({href,label,name}:{href:string;label:string;name:"Themenlink"|"Auftragslink"}){
  const [message,setMessage] = useState("");
  const [fallback,setFallback] = useState("");
  async function copy() {
    const url = new URL(href, window.location.origin).href;
    try {
      await navigator.clipboard.writeText(url);
      setFallback("");
      setMessage(name+" kopiert.");
    } catch {
      setFallback(url);
      setMessage("Du kannst den "+name+" hier markieren und kopieren.");
    }
  }
  return <div>
    <button type="button" className="min-h-11 underline" onClick={copy}>{label}</button>
    <p role="status">{message}</p>
    {fallback && <input readOnly aria-label={name} value={fallback} onFocus={e=>e.currentTarget.select()}
      className="min-h-11 w-full rounded-lg border bg-white px-2"/>}
  </div>;
}
