"use client";

// Meldet den Service Worker an (nur im fertigen Build) — damit läuft die App offline.

import { useEffect } from "react";

export function RegisterSW() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const sw = navigator.serviceWorker;
    // Sprachdateien erst nachladen, wenn die App steht: kurz nach dem Start und nach einem Update.
    let timer: ReturnType<typeof setTimeout>;
    const loadVoice = () => {
      clearTimeout(timer);
      timer = setTimeout(() => sw.controller?.postMessage("load-voice"), 5000);
    };
    loadVoice();
    sw.addEventListener("controllerchange", loadVoice);
    sw.register("/sw.js").catch(() => {
      // ohne Service Worker läuft die App trotzdem, nur nicht offline
    });
    return () => {
      clearTimeout(timer);
      sw.removeEventListener("controllerchange", loadVoice);
    };
  }, []);
  return null;
}
