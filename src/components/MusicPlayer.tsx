"use client";

import { useEffect } from "react";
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

// Keep playback outside the route tree. Even a remount reuses the same song.
let song: HTMLAudioElement | undefined;
const positionKey = "piyaa-song-position-v1";

function getSong() {
  if (song) return song;
  const track = new Audio();
  track.preload = "none";
  track.loop = true;
  track.volume = 0.35;
  track.src = siteConfig.assets.music;
  // A full document navigation cannot keep the original media element.
  try {
    const position = Number(sessionStorage.getItem(positionKey));
    if (Number.isFinite(position) && position > 0) track.currentTime = position;
  } catch { /* Private browsing can disable storage. */ }
  window.addEventListener("pagehide", () => {
    try { sessionStorage.setItem(positionKey, String(track.currentTime)); }
    catch { /* Playback still works without storage. */ }
  });
  song = track;
  return track;
}

export function MusicDock() {
  const { hydrated, musicEnabled, videoPlaying } = useProgress();

  useEffect(() => {
    if (!hydrated) return;
    const track = getSong();
    function sync() {
      const watching = videoPlaying ||
        Array.from(document.querySelectorAll("video")).some(v => !v.paused && !v.ended);
      if (!musicEnabled || watching) {
        if (!track.paused) track.pause();
      } else if (track.paused) {
        // Retry on a user gesture if the browser blocks autoplay.
        void track.play().catch(() => {});
      }
    }
    function gesture(e: Event) {
      if (e.target instanceof Element && e.target.closest("[data-music-toggle]")) return;
      if (track.paused) sync();
    }
    function media(e: Event) {
      if (e.target instanceof HTMLVideoElement) sync();
    }
    const gestures = ["click", "keydown", "touchend"];
    const events = ["play", "pause", "ended", "error"];
    gestures.forEach(name => document.addEventListener(name, gesture, true));
    events.forEach(name => document.addEventListener(name, media, true));
    window.addEventListener("pageshow", sync);
    sync();
    return () => {
      gestures.forEach(name => document.removeEventListener(name, gesture, true));
      events.forEach(name => document.removeEventListener(name, media, true));
      window.removeEventListener("pageshow", sync);
    };
  }, [hydrated, musicEnabled, videoPlaying]);

  return null;
}
