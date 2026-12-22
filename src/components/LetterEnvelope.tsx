"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { letterData } from "@/data/letter";
import { AnimatedMoon } from "./AnimatedMoon";

interface LetterEnvelopeProps {
  onOpened: () => void;
}

export function LetterEnvelope({ onOpened }: LetterEnvelopeProps) {
  const [opening, setOpening] = useState(false);

  const handleOpen = () => {
    if (opening) return;
    setOpening(true);
    window.setTimeout(() => {
      onOpened();
    }, 1150);
  };

  return (
    <section className="mx-auto flex min-h-[calc(100dvh-5rem)] w-full max-w-lg flex-col items-center justify-center px-5 pt-28 pb-16 text-center">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9 }}
        className="mb-8"
      >
        <AnimatedMoon size={82} illumination={opening ? 1 : 0.85} />
      </motion.div>

      <motion.button
        type="button"
        onClick={handleOpen}
        disabled={opening}
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: opening ? 1.03 : 1 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        aria-label="Open the sealed birthday letter envelope"
        className="group relative w-[min(330px,88vw)] cursor-pointer bg-transparent p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne rounded-xl"
      >
        {/* Soft warm glow around envelope */}
        <motion.div
          aria-hidden="true"
          animate={
            opening
              ? { scale: 1.45, opacity: 0.85 }
              : { scale: 1, opacity: 0.38 }
          }
          transition={{ duration: 0.95 }}
          className="pointer-events-none absolute -inset-6 rounded-3xl bg-[radial-gradient(circle,rgba(232,206,154,0.42)_0%,rgba(247,198,217,0.12)_50%,transparent_75%)] blur-xl"
        />

        <div className="relative h-[222px] w-full overflow-visible sm:h-[238px]">
          {/* Letter sheet sliding gently upward when opened */}
          <motion.div
            aria-hidden="true"
            initial={{ y: 12, opacity: 0.9 }}
            animate={opening ? { y: -76, opacity: 1 } : { y: 12, opacity: 0.9 }}
            transition={{ duration: 0.85, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="paper-texture-ivory absolute inset-x-4 top-3 bottom-4 z-10 flex flex-col items-center justify-start rounded-md border border-[#d8c8ad] px-4 pt-5 shadow-[0_8px_24px_rgba(0,0,0,0.2)]"
          >
            <p className="font-handwriting text-[1.15rem] text-[#5e4d37]">
              {letterData.salutation}
            </p>
            <div className="mt-2 h-px w-20 bg-[#c9b491]/60" />
            <div className="mt-2.5 h-1.5 w-32 rounded-full bg-[#c9b491]/30" />
            <div className="mt-2 h-1.5 w-24 rounded-full bg-[#c9b491]/25" />
          </motion.div>

          {/* Back envelope body */}
          <div className="paper-texture-envelope absolute inset-0 z-0 rounded-lg border border-[#d7c29e] shadow-[0_26px_64px_rgba(2,4,12,0.72)]" />

          {/* Front bottom/side folds */}
          <svg
            viewBox="0 0 330 230"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 z-20 h-full w-full rounded-lg"
            aria-hidden="true"
          >
            {/* Left fold */}
            <polygon points="0,0 165,122 0,230" fill="#e9dcc3" opacity="0.96" />
            {/* Right fold */}
            <polygon points="330,0 165,122 330,230" fill="#e5d6ba" opacity="0.96" />
            {/* Bottom fold */}
            <polygon points="0,230 165,112 330,230" fill="#efe4ce" stroke="#d5be97" strokeWidth="1" />
          </svg>

          {/* Top Flap */}
          <motion.div
            animate={
              opening
                ? { rotateX: 175 }
                : { rotateX: 0 }
            }
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            style={{
              transformOrigin: "top center",
              transformStyle: "preserve-3d",
            }}
            className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[56%]"
          >
            <svg
              viewBox="0 0 330 130"
              preserveAspectRatio="none"
              className="h-full w-full drop-shadow-[0_6px_12px_rgba(20,14,8,0.16)]"
              aria-hidden="true"
            >
              <polygon
                points="0,0 330,0 165,124"
                fill="#f2e8d4"
                stroke="#d6be97"
                strokeWidth="1.2"
              />
            </svg>
          </motion.div>

          {/* Handwritten recipient text */}
          <div className="pointer-events-none absolute inset-x-0 bottom-5 z-30 text-center">
            <p className="font-handwriting text-[1.15rem] leading-tight text-[#5a4a36]">
              {letterData.envelopeTopLine}
            </p>
            <p className="font-handwriting text-[1.72rem] font-semibold leading-tight text-[#2d241b]">
              {letterData.envelopeName}
            </p>
          </div>

          {/* Heart-shaped Wax Seal */}
          <motion.div
            animate={
              opening
                ? { scale: [1, 1.18, 0.4], opacity: [1, 0.9, 0], rotate: 18 }
                : { scale: 1, opacity: 1 }
            }
            transition={{ duration: 0.45 }}
            className="absolute left-1/2 top-[51%] z-40 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#d69aa8] bg-[radial-gradient(circle_at_35%_30%,#c25972_0%,#8e2f49_68%,#6b1e34_100%)] shadow-[0_6px_18px_rgba(0,0,0,0.4)] transition group-hover:scale-105"
          >
            <Heart
              className="h-5 w-5 text-[#f8e4e8]"
              fill="rgba(248,228,232,0.82)"
              strokeWidth={1.5}
            />
          </motion.div>
        </div>
      </motion.button>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: opening ? 0 : 0.78 }}
        transition={{ delay: 0.5 }}
        className="mt-8 font-handwriting text-[1.22rem] text-champagne"
      >
        {letterData.envelopeHint}
      </motion.p>
    </section>
  );
}
