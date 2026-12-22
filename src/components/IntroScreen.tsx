"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { siteConfig } from "@/data/siteConfig";
import { useProgress } from "@/hooks/useProgress";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";
import { AnimatedMoon } from "./AnimatedMoon";

export function IntroScreen() {
  const {
    hydrated,
    showIntro,
    setShowIntro,
    updateProgress,
    triggerMusicFromGesture,
    setSkyMood,
  } = useProgress();
  const reducedMotion = useReducedMotionSafe();

  const [step, setStep] = useState(0);
  const [opening, setOpening] = useState(false);

  useEffect(() => {
    if (!showIntro) return;
    setStep(0);
    setOpening(false);
    setSkyMood({ brightness: 0.42, warmth: 0.16, dimmed: false, starsApart: false });

    const timers: number[] = [
      window.setTimeout(() => setStep(1), reducedMotion ? 100 : 950),
      window.setTimeout(() => setStep(2), reducedMotion ? 200 : 2100),
      window.setTimeout(() => setStep(3), reducedMotion ? 300 : 3400),
    ];

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [showIntro, reducedMotion, setSkyMood]);

  // Deterministic golden burst particles
  const burstParticles = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => {
        const angle = (i / 22) * Math.PI * 2 + (i % 2 === 0 ? 0.12 : -0.1);
        const dist = 70 + ((i * 29) % 105);
        return {
          id: i,
          x: Math.cos(angle) * dist,
          y: Math.sin(angle) * dist - 40,
          size: 2.5 + (i % 4),
          delay: (i % 5) * 0.04,
          color: i % 3 === 0 ? "#f8f5ef" : i % 3 === 1 ? "#e8ce9a" : "#f7c6d9",
        };
      }),
    []
  );

  const finishIntro = () => {
    updateProgress({ introSeen: true });
    setSkyMood({ brightness: 0.72, warmth: 0.36 });
    setShowIntro(false);
  };

  const handleOpenGift = () => {
    if (opening) return;
    triggerMusicFromGesture();
    setOpening(true);
    setSkyMood({ brightness: 0.96, warmth: 0.65 });

    window.setTimeout(() => {
      finishIntro();
    }, reducedMotion ? 180 : 1250);
  };

  if (!hydrated) return null;

  return (
    <AnimatePresence>
      {showIntro && (
        <motion.div
          key="intro-screen"
          role="dialog"
          aria-modal="true"
          aria-label="Birthday Gift Introduction"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[70] flex flex-col items-center justify-center overflow-hidden bg-[#060914]/92 px-6 text-center backdrop-blur-[2px]"
        >
          {/* Ambient radial glow that blooms when gift opens */}
          <motion.div
            aria-hidden="true"
            animate={
              opening
                ? { scale: [1, 2.2], opacity: [0.2, 0.75, 0.35] }
                : { scale: 1, opacity: 0.25 }
            }
            transition={{ duration: 1.15, ease: "easeOut" }}
            className="pointer-events-none absolute left-1/2 top-1/2 h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(232,206,154,0.45)_0%,rgba(196,181,253,0.16)_45%,transparent_72%)]"
          />

          {/* Skip button for repeat visits */}
          <button
            type="button"
            onClick={finishIntro}
            className="absolute right-4 top-[max(1rem,env(safe-area-inset-top))] rounded-full border border-moonlight/15 px-3.5 py-1.5 text-xs tracking-wide text-moonlight/60 transition hover:border-champagne/40 hover:text-moonlight focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-champagne sm:right-6"
          >
            {siteConfig.intro.skipLabel}
          </button>

          <div className="relative z-10 flex w-full max-w-md flex-col items-center">
            {/* Softly glowing moon */}
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.92 }}
              animate={{
                opacity: 1,
                y: opening ? -18 : 0,
                scale: opening ? 1.08 : 1,
              }}
              transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
              className="mb-8"
            >
              <AnimatedMoon size={88} illumination={opening ? 1 : 0.86} interactive={false} />
            </motion.div>

            {/* Intro poetic sequence */}
            <div className="min-h-[168px] space-y-4">
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75 }}
                className="font-display text-[clamp(1.65rem,5vw,2.2rem)] tracking-tight text-moonlight"
              >
                {siteConfig.intro.lines[0]}
              </motion.p>

              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: step >= 1 ? 1 : 0, y: step >= 1 ? 0 : 10 }}
                transition={{ duration: 0.75 }}
                className="font-emotional text-[clamp(1.3rem,4.2vw,1.6rem)] text-moonlight/88"
              >
                {siteConfig.intro.lines[1]}
              </motion.p>

              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: step >= 2 ? 1 : 0, y: step >= 2 ? 0 : 10 }}
                transition={{ duration: 0.85 }}
                className="whitespace-pre-line font-emotional text-[clamp(1.15rem,3.8vw,1.38rem)] leading-relaxed text-champagne/92"
              >
                {siteConfig.intro.lines[2]}
              </motion.p>
            </div>

            {/* Gift box & CTA */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{
                opacity: step >= 3 ? 1 : 0,
                y: step >= 3 ? 0 : 14,
              }}
              transition={{ duration: 0.65 }}
              className="relative mt-6 flex flex-col items-center"
            >
              {/* Small opening gift box SVG */}
              <div className="relative mb-5 h-20 w-20">
                {/* Golden burst particles on open */}
                {opening &&
                  !reducedMotion &&
                  burstParticles.map((p) => (
                    <motion.span
                      key={p.id}
                      initial={{ opacity: 1, x: 0, y: 0, scale: 0.4 }}
                      animate={{ opacity: 0, x: p.x, y: p.y, scale: 1.15 }}
                      transition={{ duration: 0.95, delay: p.delay, ease: "easeOut" }}
                      className="pointer-events-none absolute left-1/2 top-1/2 rounded-full"
                      style={{
                        width: p.size,
                        height: p.size,
                        backgroundColor: p.color,
                        boxShadow: `0 0 10px ${p.color}`,
                      }}
                    />
                  ))}

                <svg
                  viewBox="0 0 88 88"
                  className="h-full w-full overflow-visible drop-shadow-[0_10px_22px_rgba(232,206,154,0.22)]"
                  aria-hidden="true"
                >
                  {/* Soft light ray emerging */}
                  <motion.path
                    d="M22 38 L44 -14 L66 38 Z"
                    fill="url(#giftRay)"
                    initial={{ opacity: 0, scaleY: 0.2 }}
                    animate={opening ? { opacity: 0.95, scaleY: 1.15 } : { opacity: 0, scaleY: 0.2 }}
                    transition={{ duration: 0.7 }}
                    style={{ transformOrigin: "44px 38px" }}
                  />
                  <defs>
                    <linearGradient id="giftRay" x1="0%" y1="100%" x2="0%" y2="0%">
                      <stop offset="0%" stopColor="rgba(232,206,154,0.85)" />
                      <stop offset="100%" stopColor="rgba(232,206,154,0)" />
                    </linearGradient>
                  </defs>
                  {/* Box base */}
                  <rect
                    x="18"
                    y="38"
                    width="52"
                    height="38"
                    rx="5"
                    fill="#161f3a"
                    stroke="#e8ce9a"
                    strokeWidth="1.6"
                  />
                  {/* Vertical ribbon */}
                  <rect x="40" y="38" width="8" height="38" fill="#e8ce9a" opacity="0.88" />
                  {/* Lid group */}
                  <motion.g
                    animate={
                      opening
                        ? { y: -22, rotate: -18, x: -6, opacity: 0.85 }
                        : { y: 0, rotate: 0, x: 0, opacity: 1 }
                    }
                    transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                    style={{ transformOrigin: "20px 38px" }}
                  >
                    <rect
                      x="14"
                      y="27"
                      width="60"
                      height="13"
                      rx="3.5"
                      fill="#1c2748"
                      stroke="#e8ce9a"
                      strokeWidth="1.6"
                    />
                    <rect x="40" y="27" width="8" height="13" fill="#e8ce9a" opacity="0.95" />
                    {/* Bow */}
                    <path
                      d="M44 27 C36 12, 23 18, 30 27 Z"
                      fill="none"
                      stroke="#f7c6d9"
                      strokeWidth="2.2"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M44 27 C52 12, 65 18, 58 27 Z"
                      fill="none"
                      stroke="#f7c6d9"
                      strokeWidth="2.2"
                      strokeLinejoin="round"
                    />
                    <circle cx="44" cy="26" r="3" fill="#e8ce9a" />
                  </motion.g>
                </svg>
              </div>

              <button
                type="button"
                onClick={handleOpenGift}
                disabled={opening}
                className="group relative inline-flex min-h-[46px] items-center justify-center rounded-full border border-champagne/65 bg-champagne/14 px-7 py-2.5 font-handwriting text-[1.4rem] tracking-wide text-moonlight shadow-[0_0_28px_rgba(232,206,154,0.18)] transition duration-300 hover:border-champagne hover:bg-champagne/24 hover:shadow-[0_0_34px_rgba(232,206,154,0.32)] active:scale-[0.97] disabled:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
              >
                {siteConfig.intro.cta}
              </button>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
