"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { BookOpen, RotateCcw } from "lucide-react";
import { letterData } from "@/data/letter";
import { siteConfig } from "@/data/siteConfig";
import { useProgress } from "@/hooks/useProgress";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";
import { MemoryReel } from "./MemoryReel";
import { DancingCat } from "./DancingCat";

interface FinalCelebrationProps {
  movie?: string;
  onReadAgain: () => void;
}

// Star point generator forming the word "PIYAA" cleanly on any aspect ratio
function buildWordPoints(text: string): Array<{ tx: number; ty: number }> {
  if (typeof document === "undefined") return [];
  const off = document.createElement("canvas");
  off.width = 760;
  off.height = 200;
  const octx = off.getContext("2d");
  if (!octx) return [];

  octx.fillStyle = "#fff";
  octx.font = "700 132px 'Georgia', serif";
  octx.textAlign = "center";
  octx.textBaseline = "middle";
  octx.fillText(text, off.width / 2, off.height / 2 + 4);

  const img = octx.getImageData(0, 0, off.width, off.height).data;
  const pts: Array<{ tx: number; ty: number }> = [];
  const step = 6;

  for (let y = 0; y < off.height; y += step) {
    for (let x = 0; x < off.width; x += step) {
      const alpha = img[(y * off.width + x) * 4 + 3];
      if (alpha > 140) {
        pts.push({
          tx: x / off.width, // 0..1
          ty: y / off.height, // 0..1
        });
      }
    }
  }
  return pts;
}

export function FinalCelebration({ onReadAgain, movie }: FinalCelebrationProps) {
  const router = useRouter();
  const {
    setSkyMood,
    resetSkyMood,
    setCatCelebrating,
    setCatMuted,
    setShowIntro,
    showToast,
    updateProgress,
  } = useProgress();
  const reducedMotion = useReducedMotionSafe();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [watching, setWatching] = useState(false);
  const [textStep, setTextStep] = useState(0);

  useEffect(() => {
    updateProgress({ celebrationSeen: true });
    setSkyMood({
      brightness: 1,
      warmth: 0.92,
      dimmed: false,
      starsApart: false,
      constellationMode: true,
    });
    setCatCelebrating(true);
    setCatMuted(true); // show inline celebrating cat right below text instead of corner duplicate

    const t1 = window.setTimeout(() => setTextStep(1), reducedMotion ? 100 : 1200);
    const t2 = window.setTimeout(() => setTextStep(2), reducedMotion ? 200 : 2500);
    const t3 = window.setTimeout(() => setTextStep(3), reducedMotion ? 300 : 3400);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      setCatCelebrating(false);
      setCatMuted(false);
      resetSkyMood();
    };
  }, [
    updateProgress,
    setSkyMood,
    resetSkyMood,
    setCatCelebrating,
    setCatMuted,
    reducedMotion,
  ]);

  // Rearranging stars canvas: scatters -> forms "PIYAA" + shooting star + soft golden confetti
  useEffect(() => {
    if (watching) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let w = canvas.clientWidth || 600;
    let h = canvas.clientHeight || 220;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const targets = buildWordPoints(siteConfig.constellationWord);
    const maxStars = Math.min(targets.length, window.innerWidth < 640 ? 220 : 340);
    const stride = targets.length > maxStars ? Math.ceil(targets.length / maxStars) : 1;
    const sampled = targets.filter((_, idx) => idx % stride === 0);

    const particles = sampled.map((pt, i) => ({
      sx: Math.random(),
      sy: Math.random(),
      tx: pt.tx,
      ty: pt.ty,
      size: 1.3 + (i % 3) * 0.55,
      phase: Math.random() * Math.PI * 2,
      color: i % 5 === 0 ? "#e8ce9a" : i % 7 === 0 ? "#f7c6d9" : "#fffaf0",
    }));

    const resize = () => {
      w = canvas.clientWidth || 600;
      h = canvas.clientHeight || 220;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const startTime = performance.now();

    const draw = (now: number) => {
      const elapsed = (now - startTime) * 0.001;
      const formProgress = reducedMotion
        ? 1
        : Math.min(1, Math.max(0, (elapsed - 0.15) / 2.2));
      const eased = 1 - Math.pow(1 - formProgress, 3);

      ctx.clearRect(0, 0, w, h);

      // Subtle golden ambient behind name
      const rad = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.45);
      rad.addColorStop(0, `rgba(232,206,154,${(0.18 * eased).toFixed(3)})`);
      rad.addColorStop(1, "rgba(232,206,154,0)");
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const x = (p.sx + (p.tx - p.sx) * eased) * w;
        const y = (p.sy + (p.ty - p.sy) * eased) * h;
        const twinkle = reducedMotion ? 1 : 0.72 + 0.28 * Math.sin(elapsed * 2.4 + p.phase);

        ctx.beginPath();
        ctx.arc(x, y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = twinkle;
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Single graceful shooting star sweeping across
      if (!reducedMotion && elapsed > 1.4 && elapsed < 3.4) {
        const stProg = (elapsed - 1.4) / 2.0;
        const sx = w * (0.95 - stProg * 0.9);
        const sy = h * (0.1 + stProg * 0.35);
        const grad = ctx.createLinearGradient(sx, sy, sx + 85, sy - 30);
        const alpha = Math.sin(stProg * Math.PI) * 0.9;
        grad.addColorStop(0, `rgba(255,250,238,${alpha.toFixed(3)})`);
        grad.addColorStop(1, "rgba(232,206,154,0)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + 85, sy - 30);
        ctx.stroke();
      }

      if (!reducedMotion) {
        raf = window.requestAnimationFrame(draw);
      }
    };

    draw(performance.now());

    return () => {
      window.removeEventListener("resize", resize);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [reducedMotion, watching]);

  // Subtle floating golden confetti dots
  const confetti = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        id: i,
        left: `${6 + ((i * 41) % 88)}%`,
        delay: (i % 7) * 0.55,
        duration: 5.5 + (i % 4) * 1.2,
        size: 3 + (i % 3) * 1.5,
        color: i % 3 === 0 ? "#e8ce9a" : i % 3 === 1 ? "#f7c6d9" : "#f8f5ef",
      })),
    []
  );

  const handleRelive = () => {
    // Replays the entire experience WITHOUT deleting unlocked progress!
    setShowIntro(true);
    router.push("/");
  };

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.9 }}
      className="relative mx-auto flex min-h-[100dvh] w-full max-w-3xl flex-col items-center justify-center overflow-hidden px-5 pt-24 pb-16 text-center"
    >
      {/* Subtle falling golden confetti */}
      {!watching && !reducedMotion &&
        confetti.map((c) => (
          <motion.span
            key={c.id}
            aria-hidden="true"
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: "92vh", opacity: [0, 0.75, 0.55, 0], rotate: 240 }}
            transition={{
              duration: c.duration,
              delay: c.delay,
              repeat: Infinity,
              ease: "linear",
            }}
            className="pointer-events-none fixed top-0 z-0 rounded-[2px]"
            style={{
              left: c.left,
              width: c.size,
              height: c.size * 1.4,
              backgroundColor: c.color,
            }}
          />
        ))}

      {/* Heart Constellation above her name */}
      <motion.svg
        viewBox="0 0 120 76"
        className="mb-1 h-16 w-24 overflow-visible sm:h-18 sm:w-28"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.4, delay: 0.8 }}
        aria-hidden="true"
      >
        <path
          d="M60 66 L32 42 L24 24 L38 14 L52 20 L60 30 L68 20 L82 14 L96 24 L88 42 Z"
          fill="none"
          stroke="rgba(247,198,217,0.45)"
          strokeWidth="1"
          strokeDasharray="2.5 3"
        />
        {[
          [60, 66], [32, 42], [24, 24], [38, 14], [52, 20],
          [60, 30], [68, 20], [82, 14], [96, 24], [88, 42],
        ].map(([cx, cy], i) => (
          <motion.circle
            key={i}
            cx={cx}
            cy={cy}
            r={i === 0 || i === 5 ? 2.6 : 2}
            fill={i % 2 === 0 ? "#f7c6d9" : "#ffeec2"}
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2.2, repeat: Infinity, delay: i * 0.14 }}
          />
        ))}
      </motion.svg>

      {/* Stars rearranging to form "PIYAA" */}
      <div className="relative h-[135px] w-full max-w-[680px] sm:h-[175px]">
        <canvas
          ref={canvasRef}
          aria-label="Stars arranged to spell PIYAA"
          className="h-full w-full"
        />
      </div>

      {/* Emotional closing message */}
      <div className="mt-4 min-h-[168px] space-y-5">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: textStep >= 1 ? 1 : 0, y: textStep >= 1 ? 0 : 12 }}
          transition={{ duration: 0.9 }}
          className="whitespace-pre-line font-emotional text-[clamp(1.22rem,4.2vw,1.55rem)] leading-relaxed text-moonlight/90"
        >
          {letterData.celebration.line1}
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: textStep >= 2 ? 1 : 0, y: textStep >= 2 ? 0 : 12 }}
          transition={{ duration: 0.9 }}
          className="font-display text-[clamp(1.9rem,6vw,2.75rem)] font-medium text-champagne drop-shadow-[0_0_24px_rgba(232,206,154,0.3)]"
        >
          {letterData.celebration.line2}
        </motion.h1>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: textStep >= 3 ? 1 : 0 }}
          transition={{ duration: 0.9 }}
          className="space-y-4"
        >
          {textStep === 3 && (
            <MemoryReel movie={movie} onOpenChange={setWatching} />
          )}
          <p className="whitespace-pre-line font-emotional text-[1.12rem] text-moonlight/74">
            {letterData.celebration.creditPrefix}{" "}
            <button
              type="button"
              onClick={() => showToast(siteConfig.easterEggs.signature, "egg")}
              className="cursor-pointer font-handwriting text-[1.45rem] text-champagne underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-champagne rounded"
            >
              {letterData.celebration.creditName}
            </button>
            .
          </p>

          {/* Celebrating Dancing Cat */}
          <div className="flex justify-center pt-1">
            <DancingCat inlineMode sizeClass="w-[88px] h-[88px] sm:w-[98px] sm:h-[98px]" />
          </div>

          {/* Action buttons */}
          <div className="flex flex-col items-center justify-center gap-3 pt-2 sm:flex-row">
            <button
              type="button"
              onClick={handleRelive}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-champagne/65 bg-champagne/16 px-6 py-2.5 text-sm font-medium text-moonlight transition hover:border-champagne hover:bg-champagne/28 sm:w-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
            >
              <RotateCcw className="h-4 w-4 text-champagne" />
              <span>{letterData.celebration.reliveLabel}</span>
            </button>

            <button
              type="button"
              onClick={onReadAgain}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-moonlight/22 bg-deepspace/70 px-6 py-2.5 text-sm font-medium text-moonlight/88 transition hover:border-champagne/50 hover:text-champagne sm:w-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
            >
              <BookOpen className="h-4 w-4" />
              <span>{letterData.celebration.rereadLabel}</span>
            </button>
          </div>
        </motion.div>
      </div>
    </motion.section>
  );
}
