"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { ArrowRight, RotateCcw } from "lucide-react";
import { siteConfig } from "@/data/siteConfig";
import { useProgress } from "@/hooks/useProgress";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";
import { withBasePath } from "@/utils/assetPath";

export function BirthdayCake() {
  const router = useRouter();
  const { progress, updateProgress, setSkyMood } = useProgress();
  const reducedMotion = useReducedMotionSafe();

  const [extinguished, setExtinguished] = useState(progress.candlesBlown);
  const [bursting, setBursting] = useState(false);

  useEffect(() => {
    if (progress.candlesBlown) {
      setExtinguished(true);
    }
  }, [progress.candlesBlown]);

  const confetti = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => {
        const angle = -Math.PI / 2 + ((i - 11.5) / 12) * 1.15;
        const speed = 75 + ((i * 31) % 105);
        return {
          id: i,
          x: Math.cos(angle) * speed,
          y: Math.sin(angle) * speed - 20,
          rot: (i * 53) % 360,
          color:
            i % 4 === 0
              ? "#e8ce9a"
              : i % 4 === 1
              ? "#f7c6d9"
              : i % 4 === 2
              ? "#c4b5fd"
              : "#f8f5ef",
          width: i % 2 === 0 ? 7 : 5,
          height: i % 3 === 0 ? 7 : 10,
        };
      }),
    []
  );

  const handleBlowCandles = () => {
    if (extinguished) return;
    setExtinguished(true);
    setBursting(true);
    updateProgress({ candlesBlown: true });
    setSkyMood({ brightness: 0.92, warmth: 0.56 });

    window.setTimeout(() => {
      setBursting(false);
    }, 1600);
  };

  const handleRelight = () => {
    setExtinguished(false);
    setBursting(false);
  };

  return (
    <section className="relative mx-auto flex w-full max-w-2xl flex-col items-center px-5 pt-8 pb-20 text-center sm:px-8 sm:pt-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="w-full rounded-3xl border border-champagne/18 bg-[#0d1326]/65 px-5 py-9 shadow-[0_20px_60px_rgba(3,5,14,0.45)] backdrop-blur-sm sm:px-10 sm:py-11"
      >
        <h2 className="font-display text-[clamp(1.55rem,5vw,2.1rem)] font-medium text-moonlight">
          {siteConfig.cake.heading}
        </h2>

        <p className="mt-2.5 whitespace-pre-line font-emotional text-[clamp(1.1rem,3.6vw,1.3rem)] leading-relaxed text-moonlight/78">
          {siteConfig.cake.instruction}
        </p>

        <div className="relative mx-auto mt-5 flex max-w-[390px] flex-col items-center justify-center">
          <motion.div
            className="pointer-events-none relative w-[82%] shrink-0"
            initial={reducedMotion ? false : { opacity: 0, y: 22, scale: 0.96 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: reducedMotion ? 0 : 1.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="absolute inset-x-[9%] top-[6%] aspect-square rounded-full border border-champagne/30 bg-[radial-gradient(ellipse_at_50%_38%,#ebbf8d52,#e29eb01c_56%,transparent_71%)] [mask-image:linear-gradient(black_45%,transparent_91%)]" />
            <svg viewBox="232 230 610 540" role="img" aria-label="Priyaa in a floral lehenga"
              className="relative block w-full [mask-image:linear-gradient(black_59%,transparent_98%)]">
              <defs>
                {/* Key out the original WebP's black backdrop in sRGB. */}
                <filter id="wish-matte" colorInterpolationFilters="sRGB">
                  <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  4 4 4 0 -0.42" />
                </filter>
              </defs>
              <image href={withBasePath("/images/piyaa.webp")} width="1204" height="1600" filter="url(#wish-matte)" />
            </svg>
            {[[11,62],[88,59],[4,38],[91,31],[14,18],[79,10],[29,2]].map(([x,y], i) => (
              <motion.span
                aria-hidden="true"
                key={i}
                className="absolute text-champagne drop-shadow-[0_0_5px_#ffc978]"
                style={{ left: x + "%", top: y + "%", fontSize: i % 2 ? 10 : 15 }}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 0.65 }}
                viewport={{ once: true }}
                animate={bursting && !reducedMotion ? { scale: [1, 1.9, 1], y: [0, -14, 0], rotate: [0, 90, 180] } : { scale: 1, y: 0 }}
                transition={{ delay: reducedMotion ? 0 : i * 0.08, duration: reducedMotion ? 0 : 0.95 }}
              >✦</motion.span>
            ))}
          </motion.div>
          <div className="relative -mt-[26%] flex aspect-[240/210] w-[62%] items-center justify-center">
            {/* Soft golden confetti */}
            <AnimatePresence>
              {bursting &&
                !reducedMotion &&
                confetti.map((piece) => (
                  <motion.span
                    key={piece.id}
                    initial={{ opacity: 1, x: 0, y: -32, rotate: 0, scale: 0.7 }}
                    animate={{
                      opacity: 0,
                      x: piece.x,
                      y: piece.y + 85,
                      rotate: piece.rot + 200,
                      scale: 1,
                    }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.35, ease: [0.16, 1, 0.3, 1] }}
                    className="pointer-events-none absolute left-1/2 top-1/2 rounded-[2px]"
                    style={{
                      width: piece.width,
                      height: piece.height,
                      backgroundColor: piece.color,
                    }}
                  />
                ))}
            </AnimatePresence>

            <button
              type="button"
              onClick={handleBlowCandles}
              disabled={extinguished}
              aria-label={
                extinguished
                  ? "Birthday candles are blown out"
                  : "Tap to blow out the birthday candles"
              }
              className="group relative flex h-full w-full cursor-pointer items-center justify-center rounded-2xl bg-transparent transition focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-champagne/70 disabled:cursor-default"
            >
              <svg
                viewBox="0 0 240 210"
                className="h-full w-full overflow-visible drop-shadow-[0_18px_36px_rgba(0,0,0,0.45)]"
                aria-hidden="true"
              >
                <defs>
                  <radialGradient id="flameGlow" cx="50%" cy="60%" r="55%">
                    <stop offset="0%" stopColor="rgba(255,232,163,0.9)" />
                    <stop offset="60%" stopColor="rgba(232,174,90,0.28)" />
                    <stop offset="100%" stopColor="rgba(232,174,90,0)" />
                  </radialGradient>
                  <linearGradient id="cakeTierBottom" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#1f2540" />
                    <stop offset="45%" stopColor="#2c3356" />
                    <stop offset="100%" stopColor="#1b2038" />
                  </linearGradient>
                  <linearGradient id="cakeTierTop" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#282f4f" />
                    <stop offset="50%" stopColor="#353d64" />
                    <stop offset="100%" stopColor="#242a47" />
                  </linearGradient>
                  <linearGradient id="frostingGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#fffaf2" />
                    <stop offset="100%" stopColor="#eadcc5" />
                  </linearGradient>
                </defs>

                {/* Soft ambient warmth around candles when lit */}
                <motion.ellipse
                  cx="120"
                  cy="58"
                  rx="78"
                  ry="46"
                  fill="url(#flameGlow)"
                  animate={{ opacity: extinguished ? 0 : 0.72 }}
                  transition={{ duration: 0.6 }}
                />

                {/* Plate */}
                <ellipse cx="120" cy="186" rx="92" ry="13" fill="#e8ce9a" opacity="0.22" />
                <ellipse
                  cx="120"
                  cy="183"
                  rx="84"
                  ry="11"
                  fill="#f8f5ef"
                  stroke="#d6c4a0"
                  strokeWidth="1.2"
                />

                {/* Bottom tier */}
                <rect
                  x="52"
                  y="130"
                  width="136"
                  height="50"
                  rx="10"
                  fill="url(#cakeTierBottom)"
                  stroke="rgba(232,206,154,0.35)"
                  strokeWidth="1"
                />
                {/* Bottom gold trim */}
                <path
                  d="M52 162 Q74 170 96 162 T140 162 T188 162"
                  fill="none"
                  stroke="#e8ce9a"
                  strokeWidth="1.6"
                  opacity="0.7"
                />
                {/* Bottom icing drips */}
                <path
                  d="M52 136 Q52 126 62 126 L178 126 Q188 126 188 136 L188 140 Q180 148 172 138 Q162 152 152 139 Q142 148 132 138 Q120 153 108 138 Q96 149 86 138 Q74 150 64 139 Q56 145 52 140 Z"
                  fill="url(#frostingGrad)"
                />

                {/* Top tier */}
                <rect
                  x="74"
                  y="88"
                  width="92"
                  height="42"
                  rx="8"
                  fill="url(#cakeTierTop)"
                  stroke="rgba(247,198,217,0.35)"
                  strokeWidth="1"
                />
                {/* Top icing drips */}
                <path
                  d="M74 93 Q74 84 82 84 L158 84 Q166 84 166 93 L166 97 Q159 105 151 95 Q141 107 132 95 Q120 109 109 95 Q99 106 90 95 Q81 103 74 97 Z"
                  fill="url(#frostingGrad)"
                />

                {/* Tiny blush pearls */}
                {[68, 92, 120, 148, 172].map((cx) => (
                  <circle key={cx} cx={cx} cy="175" r="2.6" fill="#f7c6d9" opacity="0.88" />
                ))}

                {/* Three candles */}
                {[96, 120, 144].map((x, idx) => (
                  <g key={x}>
                    {/* Candle body */}
                    <rect
                      x={x - 3.5}
                      y={idx === 1 ? 50 : 54}
                      width="7"
                      height={idx === 1 ? 35 : 31}
                      rx="2"
                      fill={idx === 1 ? "#f7c6d9" : "#e8ce9a"}
                      stroke="rgba(255,255,255,0.45)"
                      strokeWidth="0.6"
                    />
                    {/* Stripe */}
                    <line
                      x1={x - 3}
                      y1={idx === 1 ? 62 : 65}
                      x2={x + 3}
                      y2={idx === 1 ? 58 : 61}
                      stroke="#f8f5ef"
                      strokeWidth="1.2"
                      opacity="0.7"
                    />
                    {/* Wick */}
                    <line
                      x1={x}
                      y1={idx === 1 ? 50 : 54}
                      x2={x}
                      y2={idx === 1 ? 45 : 49}
                      stroke="#2f2419"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />

                    {/* Animated flame */}
                    {!extinguished ? (
                      <g
                        className="animate-flame"
                        style={{
                          transformOrigin: `${x}px ${idx === 1 ? 45 : 49}px`,
                          animationDelay: `${idx * 0.22}s`,
                        }}
                      >
                        <path
                          d={`M${x} ${idx === 1 ? 26 : 30} C${x + 6} ${
                            idx === 1 ? 36 : 40
                          } ${x + 5.5} ${idx === 1 ? 45 : 49} ${x} ${
                            idx === 1 ? 45 : 49
                          } C${x - 5.5} ${idx === 1 ? 45 : 49} ${x - 6} ${
                            idx === 1 ? 36 : 40
                          } ${x} ${idx === 1 ? 26 : 30} Z`}
                          fill="#f5b858"
                        />
                        <path
                          d={`M${x} ${idx === 1 ? 33 : 37} C${x + 3} ${
                            idx === 1 ? 39 : 43
                          } ${x + 2.5} ${idx === 1 ? 44 : 48} ${x} ${
                            idx === 1 ? 44 : 48
                          } C${x - 2.5} ${idx === 1 ? 44 : 48} ${x - 3} ${
                            idx === 1 ? 39 : 43
                          } ${x} ${idx === 1 ? 33 : 37} Z`}
                          fill="#fff8dc"
                        />
                      </g>
                    ) : (
                      /* Rising gentle smoke wisps after blowing out */
                      !reducedMotion && (
                        <motion.path
                          d={`M${x} ${idx === 1 ? 44 : 48} Q${x - 6} ${
                            idx === 1 ? 32 : 36
                          } ${x + 3} ${idx === 1 ? 20 : 24} T${x - 2} ${
                            idx === 1 ? 4 : 8
                          }`}
                          fill="none"
                          stroke="rgba(248,245,239,0.52)"
                          strokeWidth="2"
                          strokeLinecap="round"
                          initial={{ pathLength: 0, opacity: 0.75, y: 4 }}
                          animate={{ pathLength: 1, opacity: 0, y: -16 }}
                          transition={{
                            duration: 1.9,
                            delay: idx * 0.14,
                            ease: "easeOut",
                          }}
                        />
                      )
                    )}
                  </g>
                ))}
              </svg>
            </button>
          </div>
        </div>

        {/* Status / After-wish text */}
        <div className="mt-3 min-h-[76px] flex flex-col items-center justify-center">
          <AnimatePresence mode="wait">
            {!extinguished ? (
              <motion.p
                key="tap-hint"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="font-handwriting text-[1.22rem] text-champagne/88"
              >
                Tap the candles ✨
              </motion.p>
            ) : (
              <motion.div
                key="after-wish"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col items-center gap-5"
              >
                <p className="whitespace-pre-line font-emotional text-[clamp(1.22rem,3.9vw,1.45rem)] leading-relaxed text-champagne">
                  {siteConfig.cake.afterWish}
                </p>

                <div className="flex flex-col items-center gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => router.push("/surprise")}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-champagne/65 bg-champagne/16 px-6 py-2.5 text-sm font-medium tracking-wide text-moonlight shadow-[0_0_24px_rgba(232,206,154,0.18)] transition hover:border-champagne hover:bg-champagne/26 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
                  >
                    <span>{siteConfig.cake.cta}</span>
                    <ArrowRight className="h-4 w-4 text-champagne" />
                  </button>

                  <button
                    type="button"
                    onClick={handleRelight}
                    className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs text-moonlight/55 transition hover:text-moonlight/85 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-champagne"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>{siteConfig.cake.relightLabel}</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </section>
  );
}
