"use client";
import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";

export function PwaRegister() {
  const [installEvent, setInstallEvent] = useState<any>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    const onPrompt = (e: Event) => { e.preventDefault(); setInstallEvent(e); };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  if (!installEvent || dismissed) return null;
  return (
    <div className="fixed bottom-24 md:bottom-6 inset-x-4 sm:left-auto sm:right-6 sm:w-80 z-50 flex items-center gap-3 rounded-2xl bg-[#1a1a1e]/95 backdrop-blur-xl border border-white/15 p-3.5 shadow-2xl animate-fade-in">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-white">Install DhakaFLIX</p>
        <p className="text-xs text-neutral-400">Faster launches, app-like browsing.</p>
      </div>
      <button
        onClick={async () => { installEvent.prompt(); await installEvent.userChoice; setInstallEvent(null); }}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#e50914] text-white text-xs font-bold active:scale-95 transition shrink-0"
      >
        <Download className="w-3.5 h-3.5" /> Install
      </button>
      <button onClick={() => setDismissed(true)} aria-label="Dismiss" className="p-1.5 text-neutral-400 shrink-0">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
