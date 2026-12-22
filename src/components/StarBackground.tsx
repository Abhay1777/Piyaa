"use client";

import React, { useEffect, useRef } from "react";
import { siteConfig } from "@/data/siteConfig";
import { useProgress } from "@/hooks/useProgress";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";

interface Star {
  x: number; // 0..1
  y: number; // 0..1
  radius: number;
  baseAlpha: number;
  phase: number;
  speed: number;
  hue: "white" | "gold" | "lavender" | "blush";
}

interface FloatingParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  length: number;
}

export function StarBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { skyMood, showToast, videoPlaying } = useProgress();
  const reducedMotion = useReducedMotionSafe() || videoPlaying;
  const moodRef = useRef(skyMood);

  useEffect(() => {
    moodRef.current = skyMood;
  }, [skyMood]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const isLowPower = width < 640;
    const starCount = isLowPower ? 72 : 125;
    const particleCount = isLowPower ? 14 : 26;

    const palette: Record<Star["hue"], string> = {
      white: "248, 245, 239",
      gold: "232, 206, 154",
      lavender: "196, 181, 253",
      blush: "247, 198, 217",
    };

    const stars: Star[] = Array.from({ length: starCount }, (_, i) => {
      const r = Math.random();
      const hue: Star["hue"] =
        r > 0.8 ? "gold" : r > 0.65 ? "lavender" : r > 0.58 ? "blush" : "white";
      return {
        x: Math.random(),
        y: Math.random(),
        radius: i % 15 === 0 ? 1.85 + Math.random() * 0.7 : 0.6 + Math.random() * 1.15,
        baseAlpha: 0.25 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2,
        speed: 0.4 + Math.random() * 1.1,
        hue,
      };
    });

    const particles: FloatingParticle[] = Array.from({ length: particleCount }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00014,
      vy: -0.00008 - Math.random() * 0.00018,
      size: 1.2 + Math.random() * 2.1,
      alpha: 0.1 + Math.random() * 0.22,
      phase: Math.random() * Math.PI * 2,
    }));

    const shootingStars: ShootingStar[] = [];
    let nextShootAt = performance.now() + 4500 + Math.random() * 6500;

    // Smoothly interpolated mood values
    let currentBrightness = moodRef.current.brightness;
    let currentWarmth = moodRef.current.warmth;
    let currentStarVis = moodRef.current.starVisibility;
    let currentSpread = moodRef.current.starsApart ? 1 : 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const drawFrame = (now: number) => {
      const target = moodRef.current;
      const lerp = reducedMotion ? 1 : 0.045;
      currentBrightness += (target.brightness - currentBrightness) * lerp;
      currentWarmth += (target.warmth - currentWarmth) * lerp;
      currentStarVis += (target.starVisibility - currentStarVis) * (lerp * 0.8);
      currentSpread += ((target.starsApart ? 1 : 0) - currentSpread) * (lerp * 0.9);

      const dimFactor = target.dimmed ? 0.45 : 1;
      const t = now * 0.001;

      ctx.clearRect(0, 0, width, height);

      // Stars
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        let sx = s.x * width;
        let sy = s.y * height;

        // Subtle parting effect when video reveals
        if (currentSpread > 0.005) {
          const dx = s.x - 0.5;
          const dy = s.y - 0.5;
          const push = currentSpread * 0.42;
          sx = (s.x + Math.sign(dx || 1) * push * (0.25 + Math.abs(dx))) * width;
          sy = (s.y + Math.sign(dy || 1) * push * 0.22 * (0.2 + Math.abs(dy))) * height;
        }

        const twinkle = reducedMotion
          ? 0.85
          : 0.55 + 0.45 * Math.sin(t * s.speed + s.phase);
        const alpha =
          s.baseAlpha *
          twinkle *
          (0.28 + currentBrightness * 0.85) *
          currentStarVis *
          dimFactor;
        if (alpha <= 0.01) continue;

        ctx.beginPath();
        ctx.arc(sx, sy, s.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${palette[s.hue]}, ${Math.min(alpha, 0.98).toFixed(3)})`;
        ctx.fill();

        if (s.radius > 1.7 && alpha > 0.35) {
          const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, s.radius * 4.5);
          glow.addColorStop(0, `rgba(${palette[s.hue]}, ${(alpha * 0.36).toFixed(3)})`);
          glow.addColorStop(1, `rgba(${palette[s.hue]}, 0)`);
          ctx.beginPath();
          ctx.arc(sx, sy, s.radius * 4.5, 0, Math.PI * 2);
          ctx.fillStyle = glow;
          ctx.fill();
        }
      }

      // Floating subtle dust/light particles
      if (!target.dimmed) {
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          if (!reducedMotion) {
            p.x += p.vx;
            p.y += p.vy;
            if (p.y < -0.02) {
              p.y = 1.02;
              p.x = Math.random();
            }
            if (p.x < -0.02) p.x = 1.02;
            if (p.x > 1.02) p.x = -0.02;
          }

          const px = p.x * width;
          const py = p.y * height;
          const pulse = reducedMotion ? 1 : 0.65 + 0.35 * Math.sin(t * 0.9 + p.phase);
          const pAlpha = p.alpha * pulse * (0.25 + currentWarmth * 0.95);
          if (pAlpha <= 0.01) continue;

          ctx.beginPath();
          ctx.arc(px, py, p.size, 0, Math.PI * 2);
          ctx.fillStyle =
            currentWarmth > 0.38
              ? `rgba(232, 206, 154, ${Math.min(pAlpha, 0.42).toFixed(3)})`
              : `rgba(196, 181, 253, ${Math.min(pAlpha, 0.32).toFixed(3)})`;
          ctx.fill();
        }
      }

      // Occasional shooting stars (gentle, disabled under reduced motion)
      if (!reducedMotion && !target.dimmed) {
        if (now >= nextShootAt) {
          const fromRight = Math.random() > 0.35;
          shootingStars.push({
            x: fromRight ? width * (0.55 + Math.random() * 0.4) : width * (0.1 + Math.random() * 0.35),
            y: height * (0.04 + Math.random() * 0.25),
            vx: fromRight ? -5.8 - Math.random() * 2.5 : 5.2 + Math.random() * 2.2,
            vy: 2.2 + Math.random() * 1.4,
            life: 0,
            maxLife: 55 + Math.random() * 25,
            length: 70 + Math.random() * 55,
          });
          nextShootAt = now + 7000 + Math.random() * 9000;
        }

        for (let i = shootingStars.length - 1; i >= 0; i--) {
          const st = shootingStars[i];
          st.x += st.vx;
          st.y += st.vy;
          st.life += 1;
          const progress = st.life / st.maxLife;
          if (progress >= 1) {
            shootingStars.splice(i, 1);
            continue;
          }
          const fade = Math.sin(progress * Math.PI);
          const norm = Math.hypot(st.vx, st.vy) || 1;
          const tx = st.x - (st.vx / norm) * st.length;
          const ty = st.y - (st.vy / norm) * st.length;
          const grad = ctx.createLinearGradient(st.x, st.y, tx, ty);
          grad.addColorStop(0, `rgba(248, 245, 239, ${(fade * 0.85).toFixed(3)})`);
          grad.addColorStop(0.35, `rgba(232, 206, 154, ${(fade * 0.45).toFixed(3)})`);
          grad.addColorStop(1, "rgba(232, 206, 154, 0)");

          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.4;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(st.x, st.y);
          ctx.lineTo(tx, ty);
          ctx.stroke();
        }
      }

      if (!reducedMotion) {
        animationId = window.requestAnimationFrame(drawFrame);
      }
    };

    if (reducedMotion) {
      drawFrame(performance.now());
    } else {
      animationId = window.requestAnimationFrame(drawFrame);
    }

    return () => {
      window.removeEventListener("resize", resize);
      if (animationId) window.cancelAnimationFrame(animationId);
    };
  }, [reducedMotion]);

  const bgWarmOpacity = Math.min(0.42, skyMood.warmth * 0.36);
  const bgBrightnessScale = skyMood.dimmed ? 0.55 : 0.45 + skyMood.brightness * 0.65;

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-1000"
        style={{
          background:
            "radial-gradient(ellipse 100% 70% at 50% 10%, #131b33 0%, #0b1022 48%, #080b18 100%)",
          opacity: bgBrightnessScale,
        }}
      />

      {/* Warm champagne & lavender moonlight atmospheric wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-1000"
        style={{
          background:
            "radial-gradient(ellipse 85% 65% at 72% 18%, rgba(232, 206, 154, 0.32) 0%, rgba(196, 181, 253, 0.12) 45%, transparent 78%), radial-gradient(ellipse 65% 55% at 22% 82%, rgba(247, 198, 217, 0.16) 0%, transparent 70%)",
          opacity: skyMood.dimmed ? 0.08 : bgWarmOpacity,
        }}
      />

      {/* Starfield canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
      />

      {/* Hidden Easter Egg: a particularly bright twinkling star */}
      {!videoPlaying && !skyMood.constellationMode && skyMood.starVisibility > 0.2 && (
        <button
          type="button"
          onClick={() => showToast(siteConfig.easterEggs.brightStar, "egg")}
          aria-label="A bright star in the sky"
          className="fixed left-[12%] top-[16%] z-[5] flex h-10 w-10 items-center justify-center rounded-full bg-transparent text-champagne/90 transition-transform duration-300 hover:scale-125 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-champagne/60 sm:left-[15%] sm:top-[18%]"
        >
          <span className="relative flex h-3 w-3 items-center justify-center animate-twinkle">
            <span className="h-1.5 w-1.5 rounded-full bg-[#fff9e8] shadow-[0_0_12px_4px_rgba(232,206,154,0.75)]" />
            <span className="absolute h-px w-4 bg-gradient-to-r from-transparent via-[#fff9e8]/90 to-transparent" />
            <span className="absolute h-4 w-px bg-gradient-to-b from-transparent via-[#fff9e8]/90 to-transparent" />
          </span>
        </button>
      )}
    </>
  );
}
