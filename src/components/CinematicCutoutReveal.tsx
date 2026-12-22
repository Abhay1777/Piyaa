"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { siteConfig } from "@/data/siteConfig";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";

export type CinematicCardId = 6 | 7 | 8 | 9 | 10;

interface CinematicCutoutRevealProps {
  cardId: CinematicCardId;
  text: string;
  direction: 1 | -1;
  playCard7Sequence: boolean; // true only on forward swipe 6 -> 7
  playCard8Reveal: boolean;   // true on forward swipe 7 -> 8
  playCard9Reveal: boolean;   // true on forward swipe 8 -> 9
  onDragEnd: (
    event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => void;
  onStarsAwaken?: (intensity: "sparkle" | "radiant" | "warm") => void;
}

const PHOTO_MAP: Record<Exclude<CinematicCardId, 6>, { src: string; alt: string; key: string; maskBottom: string }> = {
  7: {
    src: siteConfig.assets.revealLittlePink,
    alt: "Priyaa in light pink outfit",
    key: "littlepink",
    maskBottom: "linear-gradient(to bottom, black 78%, transparent 94%)",
  },
  8: {
    src: siteConfig.assets.revealSaree,
    alt: "Priyaa in purple and gold saree",
    key: "saree",
    maskBottom: "linear-gradient(to bottom, black 85%, transparent 100%)",
  },
  9: {
    src: siteConfig.assets.revealPink,
    alt: "Priyaa in pink top and sunglasses",
    key: "pink",
    maskBottom: "linear-gradient(to bottom, black 78%, transparent 93%)",
  },
  10: {
    src: siteConfig.assets.revealTogether,
    alt: "Priyaa and a friend smiling together",
    key: "together",
    maskBottom: "linear-gradient(to bottom, black 76%, transparent 90%)",
  },
};

export function CinematicCutoutReveal({
  cardId,
  text,
  direction,
  playCard7Sequence,
  playCard8Reveal,
  playCard9Reveal,
  onDragEnd,
  onStarsAwaken,
}: CinematicCutoutRevealProps) {
  const reducedMotion = useReducedMotionSafe();
  const timersRef = useRef<number[]>([]);
  const [failedKeys, setFailedKeys] = useState<Record<string, boolean>>({});

  // Beat progression:
  // Card 6: beat 0 (darkness, faint moon outline, subtle golden spark, no photo)
  // Card 7 (6 -> 7 forward):
  //   0 (0.0s): previous message fades
  //   1 (0.5s): golden light emerges
  //   2 (1.0s): littlepink.png slowly appears
  //   3 (2.0s): moon illuminates behind her
  //   4 (2.8s): surrounding stars sparkle
  //   5 (3.5s): emotional message appears
  // Card 8: photo reveals smoothly, stars awaken, shooting star appears, message follows
  // Card 9: pink.png reveals smoothly, warm golden lighting, house windows illuminate, message follows
  const [beat, setBeat] = useState<number>(() => {
    if (cardId === 6) return 0;
    if (cardId === 7 && playCard7Sequence && !reducedMotion) return 0;
    if ((cardId === 8 && playCard8Reveal) || (cardId === 9 && playCard9Reveal)) {
      return reducedMotion ? 5 : 2;
    }
    return 5;
  });

  useEffect(() => {
    // Always clear any pending timers immediately on card change (handles rapid swiping cleanly)
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];

    if (cardId === 6) {
      setBeat(0);
      return;
    }

    if (reducedMotion) {
      setBeat(5);
      onStarsAwaken?.(cardId === 8 ? "radiant" : cardId === 9 ? "warm" : "sparkle");
      return;
    }

    if (cardId === 7) {
      if (!playCard7Sequence) {
        setBeat(5);
        onStarsAwaken?.("sparkle");
        return;
      }

      setBeat(0);
      timersRef.current = [
        window.setTimeout(() => setBeat(1), 500),  // 0.5s — golden light emerges
        window.setTimeout(() => setBeat(2), 1000), // 1.0s — littlepink appears
        window.setTimeout(() => setBeat(3), 2000), // 2.0s — moon illuminates behind her
        window.setTimeout(() => {
          setBeat(4);
          onStarsAwaken?.("sparkle");
        }, 2800),                                  // 2.8s — surrounding stars sparkle
        window.setTimeout(() => setBeat(5), 3500), // 3.5s — emotional message appears
      ];
    } else if (cardId === 8) {
      onStarsAwaken?.("radiant");
      if (!playCard8Reveal) {
        setBeat(5);
        return;
      }
      setBeat(2); // smoothly start saree reveal while littlepink dissolves
      timersRef.current = [
        window.setTimeout(() => setBeat(5), 750), // reveal message cleanly after photo appears
      ];
    } else if (cardId === 10) {
      setBeat(2);
      timersRef.current = [window.setTimeout(() => setBeat(5), 650)];
    } else if (cardId === 9) {
      onStarsAwaken?.("warm");
      if (!playCard9Reveal) {
        setBeat(5);
        return;
      }
      setBeat(2); // smoothly start pink reveal + warm house windows lighting up
      timersRef.current = [
        window.setTimeout(() => setBeat(5), 800),
      ];
    }

    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, [
    cardId,
    playCard7Sequence,
    playCard8Reveal,
    playCard9Reveal,
    reducedMotion,
    onStarsAwaken,
  ]);

  // Delicate golden particles around her silhouette
  const auraParticles = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => {
        const angle = (i / 22) * Math.PI * 2;
        const rx = 28 + (i % 4) * 14;
        const ry = 24 + ((i * 7) % 34);
        return {
          id: i,
          left: `${50 + Math.cos(angle) * rx * 0.72}%`,
          top: `${46 + Math.sin(angle) * ry * 0.88}%`,
          size: 2 + (i % 3) * 1.1,
          delay: (i % 6) * 0.42,
          duration: 3.1 + (i % 4) * 0.75,
          driftY: -12 - (i % 3) * 8,
        };
      }),
    []
  );

  // Sparkling stars field for Card 7 (2.8s+), denser/brighter on Card 8, soft warm on Card 9
  const sceneStars = useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => ({
        id: i,
        left: `${4 + ((i * 37) % 92)}%`,
        top: `${4 + ((i * 23) % 74)}%`,
        size: i % 6 === 0 ? 3.2 : i % 3 === 0 ? 2.1 : 1.4,
        delay: (i % 10) * 0.2,
        duration: 2.0 + (i % 4) * 0.65,
        gold: i % 3 === 0,
      })),
    []
  );

  const isWarm = cardId === 9;
  const showLight = cardId === 6 || cardId >= 8 || (cardId === 7 && beat >= 1);
  const showPhoto = cardId >= 8 || (cardId === 7 && beat >= 2);
  const moonLit = cardId >= 8 || (cardId === 7 && beat >= 3);
  const showStars = cardId >= 8 || (cardId === 7 && beat >= 4);
  const showMessage = cardId === 6 || beat >= 5;

  const activePhoto = cardId === 6 ? null : PHOTO_MAP[cardId];

  return (
    <motion.div
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.28}
      dragMomentum={false}
      dragTransition={{ bounceStiffness: 340, bounceDamping: 36 }}
      onDragEnd={onDragEnd}
      className="relative flex min-h-[450px] w-full max-w-[540px] cursor-grab flex-col items-center justify-between px-2 py-1 text-center select-none active:cursor-grabbing touch-pan-y sm:min-h-[510px] md:min-h-[520px] md:max-w-[780px]"
    >
      {/* Surrounding twinkling stars — Card 7 @ 2.8s, abundant on Card 8, soft warm on Card 9 */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        {sceneStars.map((st, idx) => {
          const visibleOnCard =
            showStars && (cardId === 8 || idx % 2 === 0);
          return (
            <motion.span
              key={st.id}
              initial={false}
              animate={{
                opacity: visibleOnCard
                  ? cardId === 8
                    ? [0.42, 1, 0.55]
                    : cardId === 9
                    ? [0.22, 0.62, 0.28]
                    : [0.2, 0.78, 0.26]
                  : 0,
                scale: visibleOnCard ? (cardId === 8 ? 1.15 : 0.95) : 0.4,
              }}
              transition={{
                opacity: visibleOnCard
                  ? {
                      duration: st.duration,
                      delay: cardId === 7 ? st.delay : 0,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }
                  : { duration: 0.65 },
                scale: { duration: 0.7 },
              }}
              className="absolute rounded-full"
              style={{
                left: st.left,
                top: st.top,
                width: st.size,
                height: st.size,
                backgroundColor: isWarm || st.gold ? "#ffecc2" : "#f8f5ef",
                boxShadow:
                  isWarm || st.gold
                    ? `0 0 ${cardId === 8 ? 12 : 8}px rgba(232,206,154,0.8)`
                    : `0 0 ${cardId === 8 ? 10 : 6}px rgba(248,245,239,0.75)`,
              }}
            />
          );
        })}

        {/* Occasional graceful shooting star on Card 8 */}
        {cardId === 8 && !reducedMotion && (
          <motion.span
            key="card8-shooting-star"
            aria-hidden="true"
            initial={{ x: "86vw", y: "12vh", opacity: 0 }}
            animate={{
              x: ["86vw", "18vw"],
              y: ["12vh", "36vh"],
              opacity: [0, 0.95, 0.9, 0],
            }}
            transition={{
              duration: 2.2,
              repeat: Infinity,
              repeatDelay: 4.5,
              ease: "easeOut",
            }}
            className="absolute h-[1.5px] w-24 origin-left -rotate-[19deg] rounded-full bg-gradient-to-r from-[#fffaf0] via-champagne/80 to-transparent shadow-[0_0_8px_rgba(255,240,200,0.7)]"
          />
        )}
      </div>

      {/* Upper open-sky stage (moon / subtle lit house behind her + transparent frameless cutout) */}
      <div className="relative flex h-[295px] w-full items-end justify-center sm:h-[345px] md:h-[365px]">
        {/* Moon outline (Card 6) -> Illuminated Moon behind her (Card 7 @ 2.0s, soft Card 8, warm halo Card 9) */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[43%] z-0 -translate-x-1/2 -translate-y-1/2"
          animate={{
            scale: cardId === 6 ? 0.94 : moonLit ? (cardId === 8 ? 1.04 : 1) : 0.94,
            opacity: cardId === 10 ? 0.26 : cardId === 9 ? 0.72 : 1,
          }}
          transition={{ duration: 1.25, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Atmospheric moonlight / warm gold halo */}
          <motion.div
            animate={{
              opacity: moonLit ? (isWarm ? 0.9 : cardId === 8 ? 0.9 : 0.8) : 0,
              scale: moonLit ? 1.05 : 0.72,
            }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="absolute -inset-[70%] rounded-full"
            style={{
              background: isWarm
                ? "radial-gradient(circle, rgba(255,222,155,0.42) 0%, rgba(232,188,118,0.22) 42%, transparent 76%)"
                : "radial-gradient(circle, rgba(248,245,239,0.34) 0%, rgba(232,206,154,0.22) 38%, rgba(196,181,253,0.08) 62%, transparent 78%)",
            }}
          />

          <svg
            viewBox="0 0 180 180"
            className="h-[195px] w-[195px] overflow-visible sm:h-[235px] sm:w-[235px]"
          >
            <defs>
              <radialGradient id="cinMoonBody" cx="38%" cy="32%" r="72%">
                <stop offset="0%" stopColor="#fffdf7" />
                <stop offset="52%" stopColor="#f1e8d6" />
                <stop offset="86%" stopColor="#dacbb0" />
                <stop offset="100%" stopColor="#c4b396" />
              </radialGradient>
            </defs>

            <circle cx="90" cy="90" r="82" fill="#060914" opacity={moonLit ? 0.16 : 0.82} />

            <motion.g
              initial={false}
              animate={{ opacity: moonLit ? 1 : 0 }}
              transition={{ duration: 1.25, ease: "easeInOut" }}
            >
              <circle cx="90" cy="90" r="82" fill="url(#cinMoonBody)" />
              <circle cx="62" cy="64" r="15" fill="#d3c5aa" opacity="0.24" />
              <circle cx="114" cy="86" r="18" fill="#c9ba9d" opacity="0.22" />
              <circle cx="76" cy="118" r="12" fill="#d0c2a7" opacity="0.22" />
              <circle cx="118" cy="52" r="8" fill="#c5b699" opacity="0.2" />
              <ellipse
                cx="66"
                cy="52"
                rx="30"
                ry="22"
                fill="#ffffff"
                opacity="0.18"
                transform="rotate(-24 66 52)"
              />
            </motion.g>

            {/* Faint delicate moon outline — clearly visible on Card 6 */}
            <motion.circle
              cx="90"
              cy="90"
              r="82"
              fill="none"
              stroke="rgba(232,206,154,0.45)"
              strokeWidth="1"
              animate={{ opacity: moonLit ? 0.55 : cardId === 6 ? 0.36 : 0.28 }}
              transition={{ duration: 0.9 }}
            />
          </svg>
        </motion.div>

        {/* Card 9: Subtle illustrated house in the background whose windows slowly light up warm amber-gold */}
        <AnimatePresence>
          {cardId === 9 && (
            <motion.svg
              key="card9-house-bg"
              viewBox="0 0 360 150"
              aria-hidden="true"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 0.85, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 1.1, ease: "easeOut" }}
              className="pointer-events-none absolute bottom-0 left-1/2 z-[1] h-[118px] w-[300px] -translate-x-1/2 overflow-visible sm:h-[132px] sm:w-[360px]"
            >
              <defs>
                <radialGradient id="houseWarmGlow" cx="50%" cy="62%" r="52%">
                  <stop offset="0%" stopColor="rgba(255,212,130,0.42)" />
                  <stop offset="65%" stopColor="rgba(232,178,100,0.12)" />
                  <stop offset="100%" stopColor="rgba(232,178,100,0)" />
                </radialGradient>
              </defs>
              {/* Soft horizon curve */}
              <path
                d="M10 142 Q180 120 350 142"
                fill="none"
                stroke="rgba(232,206,154,0.22)"
                strokeWidth="1"
              />
              {/* Warm glow radiating behind the little house */}
              <ellipse cx="268" cy="106" rx="72" ry="42" fill="url(#houseWarmGlow)" />
              {/* House silhouette nestled off-center right so her cutout stays clean */}
              <g transform="translate(226, 68)">
                <rect
                  x="10"
                  y="28"
                  width="64"
                  height="40"
                  rx="2"
                  fill="#181b2c"
                  stroke="rgba(232,206,154,0.45)"
                  strokeWidth="1.1"
                />
                <path
                  d="M2 30 L42 4 L82 30 Z"
                  fill="#212338"
                  stroke="rgba(232,206,154,0.58)"
                  strokeWidth="1.1"
                  strokeLinejoin="round"
                />
                {/* Door */}
                <motion.rect
                  x="36"
                  y="46"
                  width="12"
                  height="22"
                  rx="1.5"
                  fill="#f3c97c"
                  initial={{ opacity: 0.15 }}
                  animate={{ opacity: 0.9 }}
                  transition={{ duration: 1.4, delay: 0.55 }}
                />
                {/* Left window */}
                <motion.rect
                  x="17"
                  y="39"
                  width="12"
                  height="12"
                  rx="1.5"
                  fill="#ffe3a1"
                  initial={{ opacity: 0.08 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 1.3, delay: 0.25 }}
                />
                {/* Right window */}
                <motion.rect
                  x="55"
                  y="39"
                  width="12"
                  height="12"
                  rx="1.5"
                  fill="#ffe3a1"
                  initial={{ opacity: 0.08 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 1.3, delay: 0.75 }}
                />
              </g>
              {/* Soft smaller cottage silhouette balancing the far left horizon */}
              <g transform="translate(38, 92)" opacity="0.52">
                <rect x="4" y="18" width="38" height="24" rx="1.5" fill="#151929" stroke="rgba(232,206,154,0.28)" strokeWidth="0.9" />
                <path d="M0 19 L23 4 L46 19 Z" fill="#1c2034" stroke="rgba(232,206,154,0.34)" strokeWidth="0.9" />
                <motion.rect
                  x="17"
                  y="25"
                  width="8"
                  height="8"
                  rx="1"
                  fill="#ffd98a"
                  initial={{ opacity: 0.08 }}
                  animate={{ opacity: 0.85 }}
                  transition={{ duration: 1.5, delay: 0.9 }}
                />
              </g>
            </motion.svg>
          )}
        </AnimatePresence>

        {/* Golden light bloom — subtle spark on Card 6, blossoms at 0.5s on Card 7 */}
        <motion.div
          aria-hidden="true"
          initial={false}
          animate={{
            opacity: cardId === 10 ? 0 : showLight
              ? cardId === 6
                ? 0.42
                : moonLit
                ? isWarm
                  ? 0.72
                  : 0.58
                : 0.9
              : 0,
            scale: showLight
              ? cardId === 6
                ? 0.55
                : moonLit
                ? 1.48
                : 0.92
              : 0.2,
          }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute left-1/2 top-[52%] z-[2] h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            background: isWarm
              ? "radial-gradient(circle, rgba(255,226,158,0.8) 0%, rgba(232,188,118,0.32) 44%, transparent 78%)"
              : "radial-gradient(circle, rgba(255,244,210,0.82) 0%, rgba(232,206,154,0.34) 40%, rgba(232,206,154,0.06) 66%, transparent 78%)",
          }}
        />

        {/* Subtle golden core spark (Card 6 buildup & Card 7 0.5s–1.0s) */}
        {(cardId === 6 || (cardId === 7 && beat >= 1 && !showPhoto)) && (
          <motion.span
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{
              opacity: cardId === 6 ? [0.45, 0.9, 0.45] : 1,
              scale: cardId === 6 ? [0.85, 1.15, 0.85] : [0.9, 1.3, 1],
            }}
            transition={{
              duration: cardId === 6 ? 2.4 : 0.6,
              repeat: cardId === 6 ? Infinity : 0,
              ease: "easeInOut",
            }}
            className="pointer-events-none absolute left-1/2 top-[50%] z-[8] h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#fff9e6] shadow-[0_0_24px_9px_rgba(232,206,154,0.72)]"
          />
        )}

        {/* Subtle floating golden particles around her silhouette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20"
        >
          {showPhoto &&
            !reducedMotion &&
            auraParticles.map((p) => (
              <motion.span
                key={p.id}
                initial={{ opacity: 0, y: 0 }}
                animate={{
                  opacity: [0, cardId === 9 ? 0.9 : cardId === 8 ? 0.85 : 0.65, 0],
                  y: [0, p.driftY, p.driftY * 1.65],
                }}
                transition={{
                  duration: p.duration,
                  delay: p.delay,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="absolute rounded-full"
                style={{
                  left: p.left,
                  top: p.top,
                  width: p.size,
                  height: p.size,
                  backgroundColor: isWarm ? "#ffd98c" : "#ffe8b5",
                  boxShadow: isWarm
                    ? "0 0 10px rgba(255,205,120,0.85)"
                    : "0 0 8px rgba(232,206,154,0.75)",
                }}
              />
            ))}
        </div>

        {/* BORDERLESS transparent PNG cutout — NO box, NO card, NO background, NO border, NO circular crop */}
        <div className="pointer-events-none relative z-10 flex h-full w-full items-end justify-center bg-transparent">
          {/* Suppress the black matte on the original WhatsApp photo. */}
        <svg aria-hidden="true" width="0" height="0" className="absolute">
          <defs>
            <filter id="together-matte" colorInterpolationFilters="sRGB">
              <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  3.8 3.8 3.8 0 -0.45" />
            </filter>
          </defs>
        </svg>
        <AnimatePresence mode="sync">
            {showPhoto && activePhoto && !failedKeys[activePhoto.key] && (
              <motion.div
                key={activePhoto.key}
                initial={{ opacity: 0, y: 24, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{
                  opacity: 0,
                  y: -10,
                  scale: 0.97,
                  transition: { duration: 0.44, ease: "easeInOut" },
                }}
                transition={{ duration: 0.66, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-x-0 bottom-0 flex h-full items-end justify-center bg-transparent"
              >
                <motion.img
                  src={activePhoto.src}
                  alt={activePhoto.alt}
                  draggable={false}
                  onError={() =>
                    setFailedKeys((prev) => ({ ...prev, [activePhoto.key]: true }))
                  }
                  animate={
                    reducedMotion
                      ? undefined
                      : { y: [0, -5, 0] }
                  }
                  transition={
                    reducedMotion
                      ? undefined
                      : { duration: 5.2, repeat: Infinity, ease: "easeInOut" }
                  }
                  className="h-full max-h-[295px] w-auto max-w-full bg-transparent object-contain object-bottom sm:max-h-[345px] md:max-h-[365px]"
                  style={{
                    background: "transparent",
                    ...(activePhoto.key === "together" && {
                      scale: 1.9,
                      translate: "0 18%",
                      transformOrigin: "bottom center",
                      aspectRatio: "536 / 976",
                      objectFit: "cover",
                      objectPosition: "52% bottom",
                    }),
                    filter: activePhoto.key === "together"
                      ? "url(#together-matte) brightness(0.93) contrast(1.1) drop-shadow(0 3px 5px rgba(8,11,24,0.4))"
                      : "drop-shadow(0 0 20px rgba(255, 225, 170, 0.25))",
                    WebkitMaskImage: activePhoto.maskBottom,
                    maskImage: activePhoto.maskBottom,
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Emotional Message — ALWAYS positioned cleanly BELOW her cutout so her face is never covered */}
      <div className="relative z-20 mt-5 flex min-h-[124px] w-full max-w-[420px] flex-col items-center justify-start px-3 sm:mt-6">
        <AnimatePresence mode="wait">
          {showMessage && (
            <motion.p
              key={`msg-${cardId}`}
              initial={{
                opacity: 0,
                y: direction > 0 ? 12 : -8,
              }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8, transition: { duration: 0.35 } }}
              transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
              className="whitespace-pre-line font-emotional text-[clamp(1.26rem,4.5vw,1.62rem)] leading-[1.52] text-moonlight/95 drop-shadow-[0_2px_18px_rgba(8,11,24,0.95)]"
            >
              {text}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

/**
 * Golden particle dissolve played when transitioning from Card 9 -> Card 10:
 * golden particles emerge from pink.png's position and gather briefly into a glowing heart!
 */
export function GoldenHeartDissolveOverlay() {
  const reducedMotion = useReducedMotionSafe();

  const specks = useMemo(() => {
    const count = 48;
    return Array.from({ length: count }, (_, i) => {
      const t = (i / count) * Math.PI * 2;
      // Parametric heart curve target coordinates
      const hx = 16 * Math.pow(Math.sin(t), 3) * 4.2;
      const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 4.2 - 36;
      const startX = ((i * 53) % 150) - 75;
      const startY = ((i * 31) % 210) - 105;
      return {
        id: i,
        startX,
        startY,
        heartX: hx,
        heartY: hy,
        size: 2.2 + (i % 3) * 1.1,
        delay: (i % 12) * 0.025,
        color: i % 4 === 0 ? "#fffaf0" : i % 3 === 0 ? "#f7c6d9" : "#e8ce9a",
      };
    });
  }, []);

  if (reducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center overflow-visible"
    >
      {specks.map((s) => (
        <motion.span
          key={s.id}
          initial={{ opacity: 0.9, x: s.startX, y: s.startY, scale: 1 }}
          animate={{
            opacity: [0.9, 1, 0.95, 0],
            x: [s.startX, s.heartX, s.heartX, s.heartX * 1.08],
            y: [s.startY, s.heartY, s.heartY - 6, s.heartY - 18],
            scale: [0.9, 1.15, 1.05, 0.3],
          }}
          transition={{
            duration: 2.0,
            times: [0, 0.42, 0.75, 1],
            delay: s.delay,
            ease: "easeInOut",
          }}
          className="absolute rounded-full"
          style={{
            width: s.size,
            height: s.size,
            backgroundColor: s.color,
            boxShadow: `0 0 10px ${s.color}`,
          }}
        />
      ))}
    </div>
  );
}
