"use client";

import React, { useCallback, useRef } from "react";
import { motion } from "framer-motion";
import { siteConfig } from "@/data/siteConfig";
import { useProgress } from "@/hooks/useProgress";
import { cn } from "@/utils/cn";

interface AnimatedMoonProps {
  size?: number;
  illumination?: number; // 0 (dark) .. 1 (full radiant)
  interactive?: boolean;
  className?: string;
}

export function AnimatedMoon({
  size = 110,
  illumination = 1,
  interactive = true,
  className,
}: AnimatedMoonProps) {
  const tapCountRef = useRef(0);
  const resetTimerRef = useRef<number | null>(null);
  const { showToast } = useProgress();

  const handleTap = useCallback(() => {
    if (!interactive) return;
    tapCountRef.current += 1;

    if (resetTimerRef.current) {
      window.clearTimeout(resetTimerRef.current);
    }
    resetTimerRef.current = window.setTimeout(() => {
      tapCountRef.current = 0;
    }, 3200);

    if (tapCountRef.current >= 5) {
      tapCountRef.current = 0;
      showToast(siteConfig.easterEggs.moon, "egg");
    }
  }, [interactive, showToast]);

  const glowIntensity = Math.max(0.1, Math.min(1, illumination));

  const moonVisual = (
    <span
      className="relative block rounded-full select-none"
      style={{ width: size, height: size }}
    >
      {/* Outer soft halo */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -inset-[55%] rounded-full animate-gentle-glow transition-opacity duration-700"
        style={{
          background:
            "radial-gradient(circle, rgba(248,245,239,0.28) 0%, rgba(232,206,154,0.16) 36%, rgba(196,181,253,0.06) 62%, transparent 78%)",
          opacity: glowIntensity,
        }}
      />

      {/* Inner corona */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -inset-[18%] rounded-full transition-opacity duration-700"
        style={{
          background:
            "radial-gradient(circle, rgba(248,245,239,0.45) 0%, rgba(232,206,154,0.18) 55%, transparent 78%)",
          opacity: glowIntensity,
        }}
      />

      {/* Realistic moon body with subtle SVG craters */}
      <svg
        viewBox="0 0 120 120"
        width={size}
        height={size}
        className="relative z-10 block overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="moonSurfaceGrad" cx="38%" cy="32%" r="72%">
            <stop offset="0%" stopColor="#fffdf7" />
            <stop offset="48%" stopColor="#f2ead9" />
            <stop offset="82%" stopColor="#dfd3ba" />
            <stop offset="100%" stopColor="#c9ba9e" />
          </radialGradient>
          <clipPath id="moonClip">
            <circle cx="60" cy="60" r="56" />
          </clipPath>
        </defs>

        <g clipPath="url(#moonClip)">
          {/* Dark side base */}
          <circle cx="60" cy="60" r="56" fill="#141a2f" />

          {/* Illuminated surface */}
          <g style={{ opacity: glowIntensity, transition: "opacity 700ms ease" }}>
            <circle cx="60" cy="60" r="56" fill="url(#moonSurfaceGrad)" />

            {/* Soft realistic maria / craters */}
            <circle cx="42" cy="40" r="11" fill="#d3c5aa" opacity="0.28" />
            <circle cx="74" cy="54" r="14" fill="#c9ba9d" opacity="0.24" />
            <circle cx="52" cy="74" r="9.5" fill="#d0c2a7" opacity="0.25" />
            <circle cx="80" cy="34" r="6" fill="#c5b699" opacity="0.22" />
            <circle cx="34" cy="66" r="6.5" fill="#cdbfa4" opacity="0.22" />
            <circle cx="66" cy="84" r="7" fill="#c5b598" opacity="0.2" />
            <circle cx="56" cy="28" r="4" fill="#c7b89c" opacity="0.18" />
            <circle cx="88" cy="72" r="5" fill="#c2b294" opacity="0.18" />

            {/* Subtle top-left highlight */}
            <ellipse
              cx="44"
              cy="34"
              rx="22"
              ry="16"
              fill="#ffffff"
              opacity="0.18"
              transform="rotate(-24 44 34)"
            />
          </g>

          {/* Subtle delicate edge rim */}
          <circle
            cx="60"
            cy="60"
            r="55.5"
            fill="none"
            stroke="rgba(232,206,154,0.35)"
            strokeWidth="1"
          />
        </g>
      </svg>
    </span>
  );

  if (!interactive) {
    return <div className={cn("relative inline-block", className)}>{moonVisual}</div>;
  }

  return (
    <motion.button
      type="button"
      onClick={handleTap}
      whileTap={{ scale: 0.94 }}
      aria-label="Glowing moon"
      className={cn(
        "relative inline-block cursor-pointer rounded-full bg-transparent p-1 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-champagne/60",
        className
      )}
    >
      {moonVisual}
    </motion.button>
  );
}
