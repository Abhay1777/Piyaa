"use client";

import React, { useCallback, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Heart } from "lucide-react";
import { quizData } from "@/data/quiz";

interface HeartGameProps {
  onComplete: () => void;
}

const POSITIONS = [
  { x: 50, y: 48 },
  { x: 24, y: 30 },
  { x: 76, y: 62 },
  { x: 30, y: 70 },
  { x: 72, y: 28 },
];

export function HeartGame({ onComplete }: HeartGameProps) {
  const target = quizData.heartGame.targetCount;
  const [caught, setCaught] = useState(0);
  const [posIndex, setPosIndex] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [burstKey, setBurstKey] = useState(0);

  const handleCatch = useCallback(() => {
    if (caught >= target) return;

    const next = caught + 1;
    setCaught(next);
    setBurstKey((k) => k + 1);
    setFeedback(
      quizData.heartGame.caughtMessages[next - 1] ?? `${next}/${target} ✨`
    );

    if (next >= target) {
      window.setTimeout(() => {
        onComplete();
      }, 650);
    } else {
      setPosIndex((prev) => (prev + 1 + Math.floor(Math.random() * 2)) % POSITIONS.length);
    }
  }, [caught, target, onComplete]);

  const currentPos = POSITIONS[posIndex];

  return (
    <div className="flex flex-col items-center text-center">
      {/* Small animated gift box */}
      <motion.div
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
        className="mb-3"
        aria-hidden="true"
      >
        <svg viewBox="0 0 64 64" className="h-14 w-14">
          <rect
            x="12"
            y="28"
            width="40"
            height="28"
            rx="4"
            fill="#161f3a"
            stroke="#e8ce9a"
            strokeWidth="1.6"
          />
          <rect x="29" y="28" width="6" height="28" fill="#e8ce9a" opacity="0.88" />
          <rect
            x="9"
            y="20"
            width="46"
            height="10"
            rx="3"
            fill="#1e2a4d"
            stroke="#e8ce9a"
            strokeWidth="1.6"
          />
          <path
            d="M32 20 C26 9 16 14 22 20 Z M32 20 C38 9 48 14 42 20 Z"
            fill="none"
            stroke="#f7c6d9"
            strokeWidth="2"
          />
        </svg>
      </motion.div>

      <p className="font-handwriting text-[1.45rem] text-champagne">
        {quizData.heartGame.intro}
      </p>
      <p className="mt-1 font-emotional text-[1.22rem] text-moonlight/86">
        {quizData.heartGame.instruction}
      </p>

      {/* Progress pill */}
      <div
        className="mt-4 inline-flex items-center gap-2 rounded-full border border-champagne/25 bg-midnight/60 px-4 py-1 text-xs font-medium tracking-wider text-champagne"
        aria-live="polite"
      >
        <span>
          {caught}/{target}
        </span>
        <span className="flex items-center gap-1">
          {Array.from({ length: target }).map((_, i) => (
            <Heart
              key={i}
              className="h-3.5 w-3.5 transition-colors"
              fill={i < caught ? "#f7c6d9" : "transparent"}
              stroke={i < caught ? "#f7c6d9" : "rgba(232,206,154,0.45)"}
            />
          ))}
        </span>
      </div>

      {/* Bounded mobile-friendly playfield */}
      <div className="relative mt-5 h-[220px] w-full max-w-[340px] overflow-hidden rounded-2xl border border-champagne/20 bg-[radial-gradient(ellipse_at_center,rgba(232,206,154,0.08),rgba(8,11,24,0.8))] sm:h-[240px]">
        <AnimatePresence mode="wait">
          {caught < target && (
            <motion.button
              key={`heart-${posIndex}-${burstKey}`}
              type="button"
              onClick={handleCatch}
              aria-label={`Catch the floating heart (${caught} of ${target} caught)`}
              initial={{ scale: 0.65, opacity: 0 }}
              animate={{
                scale: [1, 1.1, 1],
                opacity: 1,
                y: [0, -7, 0],
              }}
              exit={{ scale: 1.5, opacity: 0 }}
              transition={{
                scale: { duration: 1.4, repeat: Infinity, ease: "easeInOut" },
                y: { duration: 2.2, repeat: Infinity, ease: "easeInOut" },
                opacity: { duration: 0.25 },
              }}
              style={{
                left: `${currentPos.x}%`,
                top: `${currentPos.y}%`,
                transform: "translate(-50%, -50%)",
              }}
              className="absolute flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-blush/14 shadow-[0_0_24px_rgba(247,198,217,0.42)] ring-1 ring-blush/40 transition active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
            >
              <Heart
                className="h-7 w-7 text-blush drop-shadow-[0_0_10px_rgba(247,198,217,0.85)]"
                fill="#f7c6d9"
                strokeWidth={1.6}
              />
            </motion.button>
          )}
        </AnimatePresence>

        {/* Feedback note */}
        <AnimatePresence mode="wait">
          {feedback && (
            <motion.p
              key={feedback}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="pointer-events-none absolute inset-x-0 bottom-3 font-handwriting text-[1.18rem] text-champagne"
            >
              {feedback}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* Skip option */}
      <button
        type="button"
        onClick={onComplete}
        className="mt-4 rounded-full px-4 py-1.5 text-xs text-moonlight/50 underline-offset-4 transition hover:text-moonlight/85 hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-champagne"
      >
        {quizData.heartGame.skipLabel}
      </button>
    </div>
  );
}
