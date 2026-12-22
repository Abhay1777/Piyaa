"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Film,
  Loader2,
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";
import { siteConfig } from "@/data/siteConfig";
import { useMediaAvailability } from "@/hooks/useMediaAvailability";
import { useProgress } from "@/hooks/useProgress";
import { cn } from "@/utils/cn";

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function VideoReveal() {
  const router = useRouter();
  const {
    progress,
    updateProgress,
    setSkyMood,
    resetSkyMood,
    setVideoPlaying,
  } = useProgress();

  const videoStatus = useMediaAvailability(siteConfig.assets.video);
  const posterStatus = useMediaAvailability(siteConfig.assets.videoPoster);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hasEnded, setHasEnded] = useState(false);
  const [revealNext, setRevealNext] = useState(false);

  // Subtle ambient dimming & stars parting when video section reveals
  useEffect(() => {
    setSkyMood({ dimmed: true, starsApart: true });
    return () => {
      setVideoPlaying(false);
      resetSkyMood();
    };
  }, [setSkyMood, resetSkyMood, setVideoPlaying]);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  const handleEnded = useCallback(() => {
    setIsPlaying(false);
    setVideoPlaying(false);
    setHasEnded(true);
    updateProgress({ videoCompleted: true });
    setSkyMood({ dimmed: false, starsApart: false, brightness: 0.78, warmth: 0.48 });

    // Brief emotional pause before revealing the next message button
    window.setTimeout(() => {
      setRevealNext(true);
    }, 850);
  }, [setVideoPlaying, updateProgress, setSkyMood]);

  // If user revisited after already completing video, show replay + next button nicely
  useEffect(() => {
    if (progress.videoCompleted && videoStatus === "available" && !isPlaying) {
      setRevealNext(true);
    }
  }, [progress.videoCompleted, videoStatus, isPlaying]);

  const togglePlay = async () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused || video.ended) {
      try {
        setIsLoading(true);
        if (video.ended) {
          video.currentTime = 0;
          setHasEnded(false);
        }
        await video.play();
      } catch {
        setIsLoading(false);
      }
    } else {
      video.pause();
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current;
    if (!video) return;
    const val = Number(e.target.value);
    video.currentTime = val;
    setCurrentTime(val);
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setMuted(nextMuted);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current;
    if (!video) return;
    const val = Number(e.target.value);
    video.volume = val;
    video.muted = val === 0;
    setVolume(val);
    setMuted(val === 0);
  };

  const handleReplay = async () => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    setHasEnded(false);
    try {
      await video.play();
    } catch {
      // Ignore autoplay errors
    }
  };

  const toggleFullscreen = async () => {
    const el = containerRef.current;
    const video = videoRef.current as (HTMLVideoElement & {
      webkitEnterFullscreen?: () => void;
    }) | null;
    if (!el) return;

    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (el.requestFullscreen) {
        await el.requestFullscreen();
      } else if (video?.webkitEnterFullscreen) {
        video.webkitEnterFullscreen();
      }
    } catch {
      // Fullscreen unsupported in this context
    }
  };

  const handleMissingDevPreview = () => {
    updateProgress({ videoCompleted: true });
    setHasEnded(true);
    setRevealNext(true);
    setSkyMood({ dimmed: false, starsApart: false, brightness: 0.78, warmth: 0.48 });
  };

  const videoAvailable = videoStatus === "available" && !loadError;

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto flex w-full max-w-3xl flex-col items-center px-4 pt-28 pb-16 text-center sm:px-8 sm:pt-32"
    >
      <h1 className="font-display text-[clamp(1.75rem,5.8vw,2.55rem)] font-medium text-moonlight">
        {siteConfig.video.heading}
      </h1>
      <p className="mt-2 font-emotional text-[clamp(1.12rem,3.6vw,1.32rem)] text-champagne/88">
        {siteConfig.video.subtitle}
      </p>

      {/* Player container */}
      <div
        ref={containerRef}
        className="relative mt-7 w-full overflow-hidden rounded-3xl border border-champagne/28 bg-[#050812] shadow-[0_24px_72px_rgba(0,0,0,0.72)]"
      >
        {videoStatus === "checking" && (
          <div className="flex aspect-video w-full flex-col items-center justify-center gap-3 text-moonlight/65">
            <Loader2 className="h-6 w-6 animate-spin text-champagne" />
            <span className="text-xs tracking-wide">Preparing your surprise...</span>
          </div>
        )}

        {videoAvailable && (
          <div className="relative flex w-full flex-col bg-black">
            <div className="relative flex max-h-[68dvh] min-h-[240px] w-full items-center justify-center bg-black">
              <video
                ref={videoRef}
                src={siteConfig.assets.video}
                poster={posterStatus === "available" ? siteConfig.assets.videoPoster : undefined}
                playsInline
                preload="metadata"
                onClick={togglePlay}
                onLoadedMetadata={(e) => {
                  setDuration(e.currentTarget.duration || 0);
                  setIsLoading(false);
                }}
                onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                onPlay={() => {
                  setIsPlaying(true);
                  setIsLoading(false);
                  setVideoPlaying(true);
                  setSkyMood({ dimmed: true, starsApart: true });
                }}
                onPause={() => {
                  setIsPlaying(false);
                  setVideoPlaying(false);
                }}
                onWaiting={() => setIsLoading(true)}
                onCanPlay={() => setIsLoading(false)}
                onEnded={handleEnded}
                onError={() => {
                  setLoadError(true);
                  setIsLoading(false);
                  setIsPlaying(false);
                  setVideoPlaying(false);
                }}
                className="max-h-[68dvh] w-full cursor-pointer object-contain"
              />

              {/* Center loading spinner */}
              {isLoading && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/35">
                  <Loader2 className="h-9 w-9 animate-spin text-champagne" />
                </div>
              )}

              {/* Center play/replay overlay */}
              {!isPlaying && !isLoading && (
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={hasEnded ? "Replay video" : "Play video"}
                  className="absolute flex h-16 w-16 items-center justify-center rounded-full border border-champagne/75 bg-midnight/65 text-champagne shadow-[0_0_32px_rgba(232,206,154,0.3)] backdrop-blur-sm transition hover:scale-105 hover:bg-midnight/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
                >
                  {hasEnded ? (
                    <RotateCcw className="h-6 w-6" />
                  ) : (
                    <Play className="ml-0.5 h-7 w-7 fill-champagne" />
                  )}
                </button>
              )}
            </div>

            {/* Custom Controls Bar */}
            <div className="flex flex-col gap-2 border-t border-moonlight/10 bg-[#0b1021]/95 px-3.5 py-2.5 sm:px-5 sm:py-3">
              {/* Seek bar */}
              <div className="flex items-center gap-2.5">
                <span className="w-10 text-left font-ui text-[0.7rem] tabular-nums text-moonlight/70">
                  {formatTime(currentTime)}
                </span>
                <input
                  type="range"
                  min={0}
                  max={duration || 0}
                  step={0.1}
                  value={currentTime}
                  onChange={handleSeek}
                  aria-label="Seek video"
                  className="video-range h-4 flex-1"
                />
                <span className="w-10 text-right font-ui text-[0.7rem] tabular-nums text-moonlight/70">
                  {formatTime(duration)}
                </span>
              </div>

              {/* Control buttons */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 sm:gap-2.5">
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={isPlaying ? "Pause video" : "Play video"}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-moonlight/90 transition hover:bg-moonlight/10 hover:text-champagne focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-champagne"
                  >
                    {isPlaying ? (
                      <Pause className="h-4 w-4" />
                    ) : (
                      <Play className="ml-0.5 h-4 w-4" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleReplay}
                    aria-label="Replay video"
                    className="flex h-8 w-8 items-center justify-center rounded-full text-moonlight/80 transition hover:bg-moonlight/10 hover:text-champagne focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-champagne"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={muted ? "Unmute video" : "Mute video"}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-moonlight/80 transition hover:bg-moonlight/10 hover:text-champagne focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-champagne"
                  >
                    {muted || volume === 0 ? (
                      <VolumeX className="h-4 w-4" />
                    ) : (
                      <Volume2 className="h-4 w-4" />
                    )}
                  </button>

                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={muted ? 0 : volume}
                    onChange={handleVolumeChange}
                    aria-label="Video volume"
                    className="video-range hidden w-20 sm:block"
                  />
                </div>

                <button
                  type="button"
                  onClick={toggleFullscreen}
                  aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-moonlight/80 transition hover:bg-moonlight/10 hover:text-champagne focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-champagne"
                >
                  {isFullscreen ? (
                    <Minimize className="h-4 w-4" />
                  ) : (
                    <Maximize className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Graceful missing-video / error placeholder */}
        {(videoStatus === "missing" || loadError) && (
          <div className="flex aspect-video min-h-[260px] w-full flex-col items-center justify-center gap-4 bg-[radial-gradient(ellipse_at_center,#141c36_0%,#080b18_100%)] px-6 py-10 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-champagne/35 bg-champagne/10 text-champagne">
              {loadError ? (
                <AlertCircle className="h-6 w-6 text-blush" />
              ) : (
                <Film className="h-6 w-6" />
              )}
            </div>

            <div className="max-w-md space-y-2">
              <h2 className="font-display text-[1.35rem] text-moonlight">
                {loadError
                  ? "Couldn't play the video file"
                  : siteConfig.video.missingTitle}
              </h2>
              <p className="font-emotional text-[1.08rem] leading-relaxed text-moonlight/74">
                {siteConfig.video.missingBody}
              </p>
              <p className="font-ui text-[0.7rem] text-moonlight/45">
                {siteConfig.video.missingNote}
              </p>
            </div>

            {!revealNext && (
              <button
                type="button"
                onClick={handleMissingDevPreview}
                className="mt-1 rounded-full border border-moonlight/20 bg-moonlight/6 px-4 py-2 text-xs text-moonlight/75 transition hover:border-champagne/50 hover:text-champagne focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-champagne"
              >
                Preview unlock (no video found)
              </button>
            )}
          </div>
        )}
      </div>

      {/* Revealed ONLY after actual video ended event (or missing-asset preview) */}
      <AnimatePresence>
        {revealNext && (
          <motion.div
            key="after-video-reveal"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="mt-10 flex flex-col items-center gap-5"
          >
            <p className="whitespace-pre-line font-emotional text-[clamp(1.3rem,4.4vw,1.65rem)] leading-relaxed text-champagne">
              {siteConfig.video.afterEndedText}
            </p>

            <button
              type="button"
              onClick={() => router.push("/my-message")}
              className={cn(
                "inline-flex min-h-[48px] items-center justify-center rounded-full border border-champagne/70 bg-champagne/18 px-8 py-3 font-handwriting text-[1.4rem] text-moonlight shadow-[0_0_32px_rgba(232,206,154,0.22)] transition hover:border-champagne hover:bg-champagne/30 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
              )}
            >
              {siteConfig.video.afterEndedCta}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
