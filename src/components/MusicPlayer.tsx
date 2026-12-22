"use client";

import { useEffect, useRef } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { useProgress } from "@/hooks/useProgress";
import { siteConfig } from "@/data/siteConfig";

export function MusicPlayer() {
  const { musicEnabled, setMusicEnabled } = useProgress();
  const Icon = musicEnabled ? Volume2 : VolumeX;
  return (
    <button type="button" aria-pressed={musicEnabled} aria-label="Background music"
      data-music-toggle onClick={() => setMusicEnabled(!musicEnabled)}
      className="inline-flex items-center gap-1.5 rounded-full border border-champagne/35 bg-midnight/70 px-3 py-1 text-xs text-champagne">
      <Icon size={14}/> Music {musicEnabled ? "On" : "Off"}
    </button>
  );
}

// One persistent element keeps its position through navigation and video pauses.
export function MusicDock() {
  const { hydrated, musicEnabled, videoPlaying } = useProgress();
  const audio = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const track = audio.current;
    if (!track || !hydrated) return;
    track.volume = 0.35;
    function sync() {
      if (!track) return;
      const blocked = !musicEnabled || videoPlaying || document.hidden ||
        !!document.querySelector("dialog[open]") ||
        Array.from(document.querySelectorAll("video")).some(v => !v.paused && !v.ended);
      if (blocked) track.pause();
      else if (track.paused) void track.play().catch(() => {
        // Browsers may require a gesture. Retry on the next tap or keypress.
      });
    }
    function gesture(e: Event) {
      if (e.target instanceof Element && e.target.closest("[data-music-toggle]")) return;
      sync();
    }
    function media(e: Event) {
      if (e.target instanceof HTMLVideoElement) sync();
    }
    const observer = new MutationObserver(sync);
    observer.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"] });
    const gestures = ["click", "keydown", "touchend"];
    const events = ["play", "pause", "ended"];
    gestures.forEach(name => document.addEventListener(name, gesture, true));
    events.forEach(name => document.addEventListener(name, media, true));
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      observer.disconnect();
      gestures.forEach(name => document.removeEventListener(name, gesture, true));
      events.forEach(name => document.removeEventListener(name, media, true));
      document.removeEventListener("visibilitychange", sync);
      track.pause();
    };
  }, [hydrated, musicEnabled, videoPlaying]);

  return <audio hidden ref={audio} loop preload="none" src={siteConfig.assets.music}/>;
}
