"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { siteConfig } from "@/data/siteConfig";
import { useProgress } from "@/hooks/useProgress";
import { cn } from "@/utils/cn";

function FallbackCat({ celebrating }: { celebrating: boolean }) {
  return (
    <svg
      viewBox="0 0 96 96"
      className={cn(
        "h-full w-full drop-shadow-[0_6px_14px_rgba(0,0,0,0.45)]",
        celebrating && "animate-bounce"
      )}
      aria-hidden="true"
    >
      {/* Cute minimal hand-drawn cat silhouette fallback when cat.gif is missing */}
      <g fill="#f8f5ef" stroke="#080b18" strokeWidth="2.5" strokeLinejoin="round">
        {/* Tail */}
        <path
          d="M70 68 C84 62, 86 44, 76 38"
          fill="none"
          stroke="#f8f5ef"
          strokeWidth="7"
          strokeLinecap="round"
        />
        {/* Body */}
        <ellipse cx="48" cy="67" rx="22" ry="18" />
        {/* Head */}
        <circle cx="48" cy="40" r="19" />
        {/* Ears */}
        <path d="M33 29 L29 14 L43 23 Z" />
        <path d="M63 29 L67 14 L53 23 Z" />
      </g>
      {/* Inner ears */}
      <path d="M34.5 27 L32 18 L40 23.5 Z" fill="#f7c6d9" />
      <path d="M61.5 27 L64 18 L56 23.5 Z" fill="#f7c6d9" />
      {/* Tiny birthday hat */}
      <path d="M41 22 L48 6 L55 22 Z" fill="#e8ce9a" stroke="#080b18" strokeWidth="1.5" />
      <circle cx="48" cy="5.5" r="2.8" fill="#f7c6d9" />
      {/* Eyes */}
      <circle cx="41.5" cy="39" r="2.4" fill="#101629" />
      <circle cx="54.5" cy="39" r="2.4" fill="#101629" />
      <circle cx="42.3" cy="38.2" r="0.8" fill="#fff" />
      <circle cx="55.3" cy="38.2" r="0.8" fill="#fff" />
      {/* Blush */}
      <ellipse cx="36" cy="44" rx="3" ry="1.8" fill="#f7c6d9" opacity="0.7" />
      <ellipse cx="60" cy="44" rx="3" ry="1.8" fill="#f7c6d9" opacity="0.7" />
      {/* Smile */}
      <path
        d="M44 45.5 Q48 49 52 45.5"
        fill="none"
        stroke="#101629"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {/* Paws */}
      <ellipse cx="37" cy="81" rx="6" ry="4" fill="#f8f5ef" stroke="#080b18" strokeWidth="2" />
      <ellipse cx="59" cy="81" rx="6" ry="4" fill="#f8f5ef" stroke="#080b18" strokeWidth="2" />
    </svg>
  );
}

interface CatSpriteProps {
  className?: string;
  sizeClass?: string;
  inlineMode?: boolean;
}

export function DancingCat({
  className,
  sizeClass = "w-[74px] h-[74px] sm:w-[86px] sm:h-[86px] md:w-[96px] md:h-[96px]",
  inlineMode = false,
}: CatSpriteProps) {
  const { videoPlaying, catCelebrating, catMuted, showIntro } = useProgress();
  const [imgFailed, setImgFailed] = useState(false);
  const [bubble, setBubble] = useState<string | null>(null);
  const [bounceKey, setBounceKey] = useState(0);

  const tapCountRef = useRef(0);
  const lastIndexRef = useRef(-1);
  const bubbleTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (bubbleTimerRef.current) {
        window.clearTimeout(bubbleTimerRef.current);
      }
    };
  }, []);

  const handleTap = useCallback(() => {
    tapCountRef.current += 1;
    setBounceKey((n) => n + 1);

    let text: string;
    if (tapCountRef.current === 10) {
      text = siteConfig.easterEggs.cat;
      tapCountRef.current = 0;
    } else {
      const pool = siteConfig.catMessages;
      let idx = Math.floor(Math.random() * pool.length);
      if (pool.length > 1 && idx === lastIndexRef.current) {
        idx = (idx + 1) % pool.length;
      }
      lastIndexRef.current = idx;
      text = pool[idx];
    }

    setBubble(text);
    if (bubbleTimerRef.current) {
      window.clearTimeout(bubbleTimerRef.current);
    }
    bubbleTimerRef.current = window.setTimeout(() => {
      setBubble(null);
      bubbleTimerRef.current = null;
    }, 3100);
  }, []);

  // Hide sticky cat during intro overlay or while video plays (or muted)
  if (!inlineMode && (videoPlaying || showIntro || catMuted)) {
    return null;
  }

  return (
    <div
      className={cn(
        inlineMode
          ? "relative inline-flex flex-col items-center"
          : "fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] right-[max(0.75rem,env(safe-area-inset-right))] z-30 flex flex-col items-end sm:bottom-5 sm:right-6",
        className
      )}
    >
      {/* Handwritten speech bubble */}
      <AnimatePresence mode="wait">
        {bubble && (
          <motion.div
            key={bubble}
            initial={{ opacity: 0, y: 8, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.92 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            role="status"
            aria-live="polite"
            className={cn(
              "pointer-events-none relative mb-1.5 max-w-[195px] rounded-2xl border border-champagne/40 bg-[#f8f5ef] px-3 py-1.5 text-center font-handwriting text-[1.05rem] leading-tight text-[#12172a] shadow-[0_8px_22px_rgba(4,7,18,0.45)]",
              inlineMode ? "self-center" : "self-end mr-1"
            )}
          >
            {bubble}
            <span
              aria-hidden="true"
              className={cn(
                "absolute -bottom-1.5 h-3 w-3 rotate-45 border-b border-r border-champagne/35 bg-[#f8f5ef]",
                inlineMode ? "left-1/2 -translate-x-1/2" : "right-5"
              )}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cat button — no box or visible card, preserves GIF transparency */}
      <motion.button
        key={bounceKey}
        type="button"
        onClick={handleTap}
        initial={bounceKey > 0 ? { scale: 1, y: 0 } : false}
        animate={
          bounceKey > 0
            ? { scale: [1, 1.18, 0.94, 1.05, 1], y: [0, -10, 0, -4, 0] }
            : catCelebrating
            ? { y: [0, -6, 0] }
            : { y: 0 }
        }
        transition={
          bounceKey > 0
            ? { duration: 0.45, ease: "easeOut" }
            : catCelebrating
            ? { duration: 1.4, repeat: Infinity, ease: "easeInOut" }
            : { duration: 0.2 }
        }
        aria-label="Tap the dancing cat for a birthday message"
        className={cn(
          "relative flex cursor-pointer items-end justify-center bg-transparent p-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-champagne/70 rounded-xl",
          sizeClass
        )}
      >
        {!imgFailed ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            ref={(node) => {
              // A missing GIF may finish loading before React attaches onError.
              if (node?.complete && !node.naturalWidth) setImgFailed(true);
            }}
            src={siteConfig.assets.catGif}
            alt="Dancing birthday cat"
            onError={() => setImgFailed(true)}
            className="h-full w-full select-none object-contain drop-shadow-[0_6px_16px_rgba(0,0,0,0.4)]"
            draggable={false}
          />
        ) : (
          <FallbackCat celebrating={catCelebrating} />
        )}
      </motion.button>
    </div>
  );
}
