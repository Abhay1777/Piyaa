"use client";

import { useEffect, useState } from "react";
import { ArrowDownUp, Music2, X } from "lucide-react";
import { useProgress } from "@/hooks/useProgress";

const embed = "https://audio.com/embed/v2/audio/1848246945221398?theme=light&layout=fixed&cover=true&footer=true&author=true&watermark=true";
const author = "https://audio.com/purvi-1848246786179965";

export function MusicPlayer() {
  const {musicEnabled,setMusicEnabled} = useProgress();
  return <button type="button" onClick={() => setMusicEnabled(!musicEnabled)}
    aria-expanded={musicEnabled} aria-label={musicEnabled ? "Close music" : "Play music"}
    className="inline-flex items-center gap-1.5 rounded-full border border-champagne/35 bg-midnight/70 px-3 py-1 text-xs text-champagne">
    <Music2 size={14}/> Music
  </button>;
}

export function MusicDock() {
  const { musicEnabled, setMusicEnabled, videoPlaying, showIntro } = useProgress();
  const [top, setTop] = useState(false);
  const [covered, setCovered] = useState(false);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    if (!musicEnabled) { setCompact(false); return; }
    if (videoPlaying) setCompact(false);
    const sync = () => setCovered(!!document.querySelector("dialog[open]") ||
      Array.from(document.querySelectorAll("video")).some(v => !v.paused && !v.ended));
    const watcher = new MutationObserver(sync);
    watcher.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"], childList: true });
    const events = ["play", "pause", "ended"];
    events.forEach(name => document.addEventListener(name, sync, true));
    sync();
    return () => {
      watcher.disconnect();
      events.forEach(name => document.removeEventListener(name, sync, true));
    };
  }, [musicEnabled, videoPlaying]);

  // Unmount the cross-origin player during videos. Hiding it alone leaves audio playing.
  if (!musicEnabled || videoPlaying || showIntro || covered) return null;
  return (
    <aside aria-label="Audio.com music"
      className={`fixed left-2 z-50 max-w-[calc(100vw-16px)] rounded-2xl border border-champagne/35 bg-[#0b1021] p-1.5 text-moonlight shadow-2xl md:left-5 ${compact ? "w-auto" : "w-[514px]"} ${top ? "top-[6rem]" : "bottom-[max(.75rem,env(safe-area-inset-bottom))]"}`}>
      <div className="flex items-center gap-2 px-1 text-xs text-champagne">
        <button type="button" className="mr-auto flex items-center gap-2 p-2" aria-expanded={!compact}
          onClick={() => setCompact(c => !c)}>
          <Music2 size={14}/> {compact ? "Show song" : "Minimize"}
        </button>
        <button onClick={() => setTop(t => !t)} aria-label="Move music player" className="p-2"><ArrowDownUp size={15}/></button>
        <button onClick={() => { setCompact(false); setMusicEnabled(false); }} aria-label="Stop music" className="p-2"><X size={16}/></button>
      </div>
      <div hidden={compact}>
        <iframe title="Chaand Baaliyan by Aditya A. on Audio.com" src={embed}
          className="block h-[235px] w-full rounded-xl border-0" data-audiocom-embed="" />
        <div className="flex flex-wrap justify-center gap-x-4 py-2 text-xs text-moonlight/80">
          <a href={author} target="_blank" rel="noopener noreferrer">@purvi-1848246786179965</a>
          <a href={author + "/audio/chaand-baaliyan-aditya-a-trending-song-official-video"}
            target="_blank" rel="noopener noreferrer" className="underline">Open song ↗</a>
        </div>
      </div>
    </aside>
  );
}
