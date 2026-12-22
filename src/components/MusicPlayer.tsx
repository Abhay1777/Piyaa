"use client";

import React, { useCallback, useEffect, useRef } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { siteConfig } from "@/data/siteConfig";
import { useMediaAvailability } from "@/hooks/useMediaAvailability";
import { useProgress } from "@/hooks/useProgress";

const TARGET_VOLUME = 0.24;
const FADE_MS = 650;

export function MusicPlayer() {
  const status = useMediaAvailability(siteConfig.assets.music);
  const {
    musicEnabled,
    setMusicEnabled,
    setMusicAvailable,
    videoPlaying,
    musicGestureTick,
  } = useProgress();

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeFrameRef = useRef<number | null>(null);
  const wasPlayingBeforeVideoRef = useRef(false);

  useEffect(() => {
    setMusicAvailable(status === "available");
  }, [status, setMusicAvailable]);

  const fadeTo = useCallback((targetVol: number, onDone?: () => void) => {
    const audio = audioRef.current;
    if (!audio) return;
    if (fadeFrameRef.current) {
      window.cancelAnimationFrame(fadeFrameRef.current);
      fadeFrameRef.current = null;
    }

    const startVol = audio.volume;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const ratio = Math.min(1, elapsed / FADE_MS);
      const nextVol = startVol + (targetVol - startVol) * ratio;
      audio.volume = Math.max(0, Math.min(1, nextVol));

      if (ratio < 1) {
        fadeFrameRef.current = window.requestAnimationFrame(step);
      } else {
        fadeFrameRef.current = null;
        onDone?.();
      }
    };

    fadeFrameRef.current = window.requestAnimationFrame(step);
  }, []);

  const startPlayback = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || status !== "available") return;
    try {
      audio.volume = 0;
      await audio.play();
      fadeTo(TARGET_VOLUME);
    } catch {
      // Autoplay blocked until user clicks music toggle directly
    }
  }, [fadeTo, status]);

  // If user interacted with intro CTA and already preferred music ON, gently start it
  useEffect(() => {
    if (musicGestureTick > 0 && musicEnabled && status === "available" && !videoPlaying) {
      void startPlayback();
    }
  }, [musicGestureTick, musicEnabled, status, videoPlaying, startPlayback]);

  // Pause music while video plays; resume only if previously enabled
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || status !== "available") return;

    if (videoPlaying) {
      wasPlayingBeforeVideoRef.current = !audio.paused && musicEnabled;
      if (!audio.paused) {
        fadeTo(0, () => {
          audio.pause();
        });
      }
    } else if (wasPlayingBeforeVideoRef.current && musicEnabled) {
      wasPlayingBeforeVideoRef.current = false;
      void startPlayback();
    }
  }, [videoPlaying, musicEnabled, status, fadeTo, startPlayback]);

  useEffect(() => {
    return () => {
      if (fadeFrameRef.current) {
        window.cancelAnimationFrame(fadeFrameRef.current);
      }
    };
  }, []);

  const toggleMusic = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || status !== "available") return;

    if (musicEnabled && !audio.paused) {
      setMusicEnabled(false);
      fadeTo(0, () => {
        audio.pause();
      });
    } else {
      setMusicEnabled(true);
      if (!videoPlaying) {
        await startPlayback();
      }
    }
  }, [musicEnabled, status, videoPlaying, setMusicEnabled, fadeTo, startPlayback]);

  if (status !== "available") {
    return null;
  }

  return (
    <>
      <audio
        ref={audioRef}
        src={siteConfig.assets.music}
        loop
        preload="none"
        aria-hidden="true"
      />
      <button
        type="button"
        onClick={toggleMusic}
        aria-label={musicEnabled ? "Mute background music" : "Play background music"}
        aria-pressed={musicEnabled}
        title={musicEnabled ? "Mute music" : "Play soft music"}
        className="flex h-8 w-8 items-center justify-center rounded-full border border-champagne/25 bg-deepspace/70 text-moonlight/85 transition hover:border-champagne/55 hover:text-champagne focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-champagne"
      >
        {musicEnabled ? (
          <Volume2 className="h-3.5 w-3.5 text-champagne" />
        ) : (
          <VolumeX className="h-3.5 w-3.5 text-moonlight/65" />
        )}
      </button>
    </>
  );
}
