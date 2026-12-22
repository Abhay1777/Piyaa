"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  type PanInfo,
  animate, useMotionValue, useIsPresent, useReducedMotion,
} from "framer-motion";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Mail, Moon } from "lucide-react";
import { messageCardCopy, messageCards } from "@/data/messages";
import { siteConfig } from "@/data/siteConfig";
import { useProgress } from "@/hooks/useProgress";
import { StoryVisual } from "./StoryVisuals";
import {
  CinematicCutoutReveal,
  GoldenHeartDissolveOverlay,
  type CinematicCardId,
} from "./CinematicCutoutReveal";
import { cn } from "@/utils/cn";

const SWIPE_DISTANCE_THRESHOLD = 52;
const SWIPE_VELOCITY_THRESHOLD = 380;

// Drive the drag and the exit with one transform. A successful swipe never
// springs back to the center before the outgoing card leaves.
function SwipeCard({ direction, warmth, onSwipe, children }: {
  direction: number;
  warmth: number;
  onSwipe: (info: PanInfo) => boolean;
  children: React.ReactNode;
}) {
  const reduced = useReducedMotion();
  const present = useIsPresent();
  const x = useMotionValue(reduced ? 0 : direction * 74);
  const ease = [0.22, 0.72, 0.26, 1] as const;
  return (
    <motion.article
      aria-hidden={!present}
      onPanStart={() => x.stop()}
      onPan={(_, {offset}) => {
        if (!reduced && Math.abs(offset.x) > Math.abs(offset.y)) {
          x.set(116 * Math.tanh(offset.x / 165));
        }
      }}
      onPanEnd={(event, info) => {
        if (event.type === "pointercancel" || !onSwipe(info)) {
          animate(x, 0, { duration: 0.22, ease });
        }
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, x: 0 }}
      transition={reduced ? {duration: 0.12} : {
        x: { duration: 0.34, ease },
        opacity: { duration: 0.26, delay: 0.06, ease: "easeOut" },
      }}
      variants={{
        leave: (dir: number) => ({
          x: reduced ? 0 : -dir * 148,
          opacity: 0,
          transition: { duration: reduced ? 0.1 : 0.20, ease: [0.28, 0.08, 0.44, 1] },
        }),
      }}
      exit="leave"
      className="paper-texture-midnight relative col-start-1 row-start-1 z-10 flex min-h-[430px] w-full touch-pan-y cursor-grab flex-col justify-between rounded-3xl border border-champagne/38 px-6 py-7 text-center select-none active:cursor-grabbing sm:min-h-[465px] sm:px-8 sm:py-8"
      style={{
        x, willChange: "transform, opacity", pointerEvents: present ? "auto" : "none",
        boxShadow: `0 16px 36px rgba(2,4,12,0.55), 0 0 24px rgba(232,206,154,${0.06 + warmth * 0.16})`,
      }}
    >
      {children}
    </motion.article>
  );
}

export function MessageCards() {
  const router = useRouter();
  const { updateProgress, setSkyMood, resetSkyMood } = useProgress();

  const total = messageCards.length;
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [prevCardId, setPrevCardId] = useState<number>(1);
  const [dissolveKey, setDissolveKey] = useState(0);
  const [showHeartDissolve, setShowHeartDissolve] = useState(false);

  const dissolveTimerRef = useRef<number | null>(null);
  const activeCard = messageCards[index];
  const isFirst = index === 0;
  const isLast = index === total - 1;
  const isCinematicScene =
    activeCard.id === 6 ||
    activeCard.id === 7 ||
    activeCard.id === 8 ||
    activeCard.id === 9 || activeCard.id === 10;

  const playCard7Sequence = activeCard.id === 7 && prevCardId === 6;
  const playCard8Reveal = activeCard.id === 8 && prevCardId === 7;
  const playCard9Reveal = activeCard.id === 9 && prevCardId === 8;

  // Decode the transparent cutouts before reaching Card 6
  useEffect(() => {
    const urls = [
      siteConfig.assets.revealLittlePink,
      siteConfig.assets.revealSaree,
      siteConfig.assets.revealPink,
      siteConfig.assets.revealTogether,
    ];
    urls.forEach((src) => {
      const img = new window.Image();
      img.src = src;
      void img.decode().catch(() => {});
    });
  }, []);

  // Dynamically transform the night sky according to the active card's emotional meaning
  useEffect(() => {
    if (activeCard.id === 6) {
      setSkyMood({
        brightness: 0.04,
        warmth: 0.02,
        starVisibility: 0.03,
        dimmed: true,
        starsApart: false,
      });
    } else if (activeCard.id === 7 && playCard7Sequence) {
      setSkyMood({
        brightness: 0.14,
        warmth: 0.24,
        starVisibility: 0.03,
        dimmed: true,
        starsApart: false,
      });
    } else if (activeCard.id === 9) {
      setSkyMood({
        brightness: 0.72,
        warmth: 0.85,
        starVisibility: 0.75,
        dimmed: false,
        starsApart: false,
      });
    } else {
      setSkyMood({
        brightness: activeCard.brightness,
        warmth: activeCard.warmth,
        starVisibility: 1,
        dimmed: false,
        starsApart: false,
      });
    }

    if (index === total - 1) {
      updateProgress({ messagesCompleted: true });
    }
  }, [
    activeCard.id,
    activeCard.brightness,
    activeCard.warmth,
    playCard7Sequence,
    index,
    total,
    setSkyMood,
    updateProgress,
  ]);

  const handleStarsAwaken = useCallback(
    (intensity: "sparkle" | "radiant" | "warm") => {
      if (intensity === "sparkle") {
        setSkyMood({
          brightness: 0.48,
          warmth: 0.46,
          starVisibility: 0.82,
          dimmed: false,
          starsApart: false,
        });
      } else if (intensity === "radiant") {
        setSkyMood({
          brightness: 0.76,
          warmth: 0.54,
          starVisibility: 1,
          dimmed: false,
          starsApart: false,
        });
      } else {
        setSkyMood({
          brightness: 0.74,
          warmth: 0.88,
          starVisibility: 0.72,
          dimmed: false,
          starsApart: false,
        });
      }
    },
    [setSkyMood]
  );

  useEffect(() => {
    return () => {
      if (dissolveTimerRef.current) {
        window.clearTimeout(dissolveTimerRef.current);
      }
      resetSkyMood();
    };
  }, [resetSkyMood]);

  const triggerTransition = useCallback(
    (nextIdx: number, dir: 1 | -1) => {
      const leavingId = messageCards[index].id;
      const enteringId = messageCards[nextIdx].id;

      // Cancel any ongoing dissolve overlay when navigating quickly
      if (dissolveTimerRef.current) {
        window.clearTimeout(dissolveTimerRef.current);
        dissolveTimerRef.current = null;
      }

      // Card 9 -> Card 10: dissolve pink photograph into golden particles forming a glowing heart
      if (leavingId === 9 && enteringId === 10) {
        setDissolveKey((k) => k + 1);
        setShowHeartDissolve(true);
        dissolveTimerRef.current = window.setTimeout(() => {
          setShowHeartDissolve(false);
          dissolveTimerRef.current = null;
        }, 2150);
      } else {
        setShowHeartDissolve(false);
      }

      setPrevCardId(leavingId);
      setDirection(dir);
      setIndex(nextIdx);
    },
    [index]
  );

  const goNext = useCallback(() => {
    if (index >= total - 1) return;
    triggerTransition(index + 1, 1);
  }, [index, total, triggerTransition]);

  const goPrev = useCallback(() => {
    if (index <= 0) return;
    triggerTransition(index - 1, -1);
  }, [index, triggerTransition]);

  // Keyboard navigation (Left / Right arrows)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goNext, goPrev]);

  const swipe = ({offset, velocity}: PanInfo) => {
    const distance = Math.abs(offset.x);
    if (distance < 14 || distance < Math.abs(offset.y) ||
        (distance < SWIPE_DISTANCE_THRESHOLD && Math.abs(velocity.x) < SWIPE_VELOCITY_THRESHOLD)) return false;
    if (offset.x < 0 && !isLast) goNext();
    else if (offset.x > 0 && !isFirst) goPrev();
    else return false;
    return true;
  };

  const formattedCurrent = String(index + 1).padStart(2, "0");
  const formattedTotal = String(total).padStart(2, "0");
  const progressPct = ((index + 1) / total) * 100;

  return (
    <section className="relative mx-auto flex min-h-[100dvh] w-full max-w-3xl flex-col items-center justify-center px-4 pt-24 pb-12 sm:px-6 sm:pt-28">
      {/* Extra atmospheric darkness veil on Card 6; warm golden ambiance wash on Card 9 */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{
          opacity: activeCard.id === 6 ? 0.72 : activeCard.id === 7 ? 0.14 : 0,
        }}
        transition={{ duration: 1.1, ease: "easeInOut" }}
        className="pointer-events-none fixed inset-0 z-[1] bg-[#02040a]"
      />

      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{
          opacity: activeCard.id === 9 ? 0.52 : activeCard.id === 10 ? 0.28 : 0,
        }}
        transition={{ duration: 1.3, ease: "easeInOut" }}
        className="pointer-events-none fixed inset-0 z-[1]"
        style={{
          background:
            "radial-gradient(ellipse 90% 70% at 50% 60%, rgba(255,208,128,0.34) 0%, rgba(232,174,102,0.12) 48%, transparent 80%)",
        }}
      />

      {/* Subtle eyebrow */}
      <div className="relative z-10 mb-4 flex items-center gap-2 text-[0.7rem] uppercase tracking-[0.2em] text-champagne/75">
        <Moon className="h-3.5 w-3.5" strokeWidth={1.6} />
        <span>You Are The Light</span>
      </div>

      {/* Main Stage (Card Deck OR Borderless Cinematic Cutout Scene for Cards 6–10) */}
      <div className="relative z-10 flex min-h-[450px] w-full max-w-[780px] items-center justify-center sm:min-h-[510px]">
        {/* Golden particle heart dissolve when leaving Card 9 for Card 10 */}
        {showHeartDissolve && <GoldenHeartDissolveOverlay key={dissolveKey} />}

        <AnimatePresence mode="wait">
          {isCinematicScene ? (
            <motion.div
              key="cinematic-cutout-scene"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.32, ease: "easeOut" } }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="flex w-full items-center justify-center"
            >
              <CinematicCutoutReveal
                cardId={activeCard.id as CinematicCardId}
                text={activeCard.text}
                direction={direction}
                playCard7Sequence={playCard7Sequence}
                playCard8Reveal={playCard8Reveal}
                playCard9Reveal={playCard9Reveal}
                onDragEnd={(event, info) => { if (event.type !== "pointercancel") swipe(info); }}
                onStarsAwaken={handleStarsAwaken}
              />
            </motion.div>
          ) : (
            <motion.div
              key="card-deck-wrapper"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.3 } }}
              transition={{ duration: 0.5 }}
              className="relative grid min-h-[430px] w-full max-w-[390px] grid-cols-1 sm:min-h-[465px]"
            >
              {/* Back card 2 */}
              {index + 2 < total && (
                <div
                  aria-hidden="true"
                  className="paper-texture-midnight pointer-events-none absolute inset-x-3 top-3 bottom-3 rounded-3xl border border-champagne/14 opacity-50 shadow-[0_20px_50px_rgba(2,4,12,0.5)] transition-transform duration-500"
                  style={{ transform: "rotate(4deg) translateY(8px) scale(0.94)" }}
                />
              )}

              {/* Back card 1 */}
              {index + 1 < total && (
                <div
                  aria-hidden="true"
                  className="paper-texture-midnight pointer-events-none absolute inset-x-1.5 top-1.5 bottom-1.5 rounded-3xl border border-champagne/22 opacity-75 shadow-[0_22px_55px_rgba(2,4,12,0.6)] transition-transform duration-500"
                  style={{ transform: "rotate(-2.8deg) translateY(4px) scale(0.97)" }}
                />
              )}

              {/* Active Swipeable Card */}
              <AnimatePresence initial={false} mode="sync" custom={direction}>
                <SwipeCard key={activeCard.id} direction={direction} warmth={activeCard.warmth} onSwipe={swipe}>
                  {/* Delicate corner marks */}
                  <span aria-hidden="true" className="absolute left-3.5 top-3.5 h-3.5 w-3.5 border-l border-t border-champagne/40" />
                  <span aria-hidden="true" className="absolute right-3.5 top-3.5 h-3.5 w-3.5 border-r border-t border-champagne/40" />
                  <span aria-hidden="true" className="absolute bottom-3.5 left-3.5 h-3.5 w-3.5 border-b border-l border-champagne/40" />
                  <span aria-hidden="true" className="absolute bottom-3.5 right-3.5 h-3.5 w-3.5 border-b border-r border-champagne/40" />

                  {/* Top card number accent */}
                  <div className="flex items-center justify-between text-[0.7rem] tracking-[0.18em] text-champagne/65">
                    <span className="font-handwriting text-[1.05rem] tracking-normal text-champagne/80">
                      note {formattedCurrent}
                    </span>
                    <span className="font-ui tabular-nums opacity-75">
                      {formattedCurrent} / {formattedTotal}
                    </span>
                  </div>

                  {/* Bespoke Story Visual */}
                  <div className="my-2">
                    <StoryVisual visualKey={activeCard.visualKey} />
                  </div>

                  {/* Emotional Message Text */}
                  <p className="whitespace-pre-line font-emotional text-[clamp(1.24rem,4.3vw,1.52rem)] leading-[1.52] text-moonlight/95">
                    {activeCard.text}
                  </p>

                  {/* First card gentle instruction / quiet footer */}
                  <div className="mt-4 min-h-[26px]">
                    {activeCard.note ? (
                      <p className="font-handwriting text-[1.08rem] text-champagne/86">
                        {activeCard.note}
                      </p>
                    ) : (
                      <span
                        aria-hidden="true"
                        className="mx-auto block h-px w-12 bg-gradient-to-r from-transparent via-champagne/40 to-transparent"
                      />
                    )}
                  </div>
                </SwipeCard>
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Controls & Progress */}
      <div className="relative z-10 mt-6 flex w-full max-w-[390px] flex-col items-center gap-4">
        {/* Progress bar */}
        <div className="h-[2px] w-full overflow-hidden rounded-full bg-moonlight/12">
          <motion.div
            animate={{ scaleX: progressPct / 100 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="h-full origin-left rounded-full bg-gradient-to-r from-lavender/80 via-champagne to-blush/90"
          />
        </div>

        {/* Navigation buttons */}
        <div className="flex w-full items-center justify-between gap-3">
          <button
            type="button"
            onClick={goPrev}
            disabled={isFirst}
            aria-label={messageCardCopy.prevLabel}
            className={cn(
              "inline-flex min-h-[42px] items-center gap-1 rounded-full border px-4 py-2 text-xs font-medium tracking-wide transition focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-champagne",
              isFirst
                ? "cursor-not-allowed border-moonlight/10 text-moonlight/28"
                : "border-moonlight/20 bg-deepspace/70 text-moonlight/85 hover:border-champagne/50 hover:text-champagne"
            )}
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Prev</span>
          </button>

          <span
            aria-live="polite"
            className="font-ui text-xs font-medium tabular-nums tracking-[0.16em] text-champagne/88"
          >
            {formattedCurrent} / {formattedTotal}
          </span>

          <button
            type="button"
            onClick={goNext}
            disabled={isLast}
            aria-label={messageCardCopy.nextLabel}
            className={cn(
              "inline-flex min-h-[42px] items-center gap-1 rounded-full border px-4 py-2 text-xs font-medium tracking-wide transition focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-champagne",
              isLast
                ? "cursor-not-allowed border-moonlight/10 text-moonlight/28"
                : "border-champagne/50 bg-champagne/14 text-champagne hover:bg-champagne/24"
            )}
          >
            <span>Next</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Subtle helper text for touch & desktop */}
        {!isLast && (
          <p className="text-[0.7rem] text-moonlight/42">
            Swipe card or use arrows
          </p>
        )}
      </div>

      {/* Final Card Reveal: Glowing Sealed Envelope */}
      <AnimatePresence>
        {isLast && (
          <motion.div
            key="final-envelope-cta"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.75, delay: 0.25 }}
            className="relative z-10 mt-9 flex w-full max-w-sm flex-col items-center rounded-3xl border border-champagne/35 bg-[#10172d]/78 px-6 py-7 text-center shadow-[0_0_48px_rgba(232,206,154,0.16)] backdrop-blur-md"
          >
            <motion.div
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
              className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-champagne/55 bg-champagne/14 text-champagne shadow-[0_0_24px_rgba(232,206,154,0.28)]"
            >
              <Mail className="h-5 w-5" strokeWidth={1.6} />
            </motion.div>

            <p className="font-emotional text-[1.4rem] text-moonlight">
              {messageCardCopy.endHeading}
            </p>

            <button
              type="button"
              onClick={() => router.push("/one-last-thing")}
              className="mt-4 inline-flex min-h-[46px] items-center justify-center rounded-full border border-champagne/70 bg-champagne/18 px-7 py-2.5 font-handwriting text-[1.38rem] text-moonlight shadow-[0_0_28px_rgba(232,206,154,0.22)] transition hover:border-champagne hover:bg-champagne/30 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
            >
              {messageCardCopy.endCta}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
