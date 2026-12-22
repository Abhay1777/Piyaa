"use client";

import React from "react";
import { motion } from "framer-motion";
import type { MessageCard } from "@/data/messages";

interface StoryVisualProps {
  visualKey: MessageCard["visualKey"];
}

export function StoryVisual({ visualKey }: StoryVisualProps) {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto flex h-[118px] w-[180px] items-center justify-center sm:h-[132px] sm:w-[210px]"
    >
      <svg viewBox="0 0 200 120" className="h-full w-full overflow-visible">
        <defs>
          <radialGradient id="svMoonGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(248,245,239,0.5)" />
            <stop offset="50%" stopColor="rgba(232,206,154,0.22)" />
            <stop offset="100%" stopColor="rgba(232,206,154,0)" />
          </radialGradient>
          <radialGradient id="svGoldGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(255,244,210,0.9)" />
            <stop offset="45%" stopColor="rgba(232,206,154,0.35)" />
            <stop offset="100%" stopColor="rgba(232,206,154,0)" />
          </radialGradient>
          <radialGradient id="svHeartGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(247,198,217,0.72)" />
            <stop offset="55%" stopColor="rgba(232,206,154,0.22)" />
            <stop offset="100%" stopColor="rgba(247,198,217,0)" />
          </radialGradient>
          <radialGradient id="svMoonBody" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#fffdf7" />
            <stop offset="65%" stopColor="#eae0cb" />
            <stop offset="100%" stopColor="#cbbca0" />
          </radialGradient>
          <mask id="svCrescentMask">
            <rect width="200" height="120" fill="black" />
            <circle cx="100" cy="60" r="28" fill="white" />
            <circle cx="113" cy="54" r="24" fill="black" />
          </mask>
        </defs>

        {visualKey === "full-moon-stars" && (
          <g>
            <circle cx="100" cy="60" r="52" fill="url(#svMoonGlow)" />
            <motion.circle
              cx="100"
              cy="60"
              r="28"
              fill="url(#svMoonBody)"
              initial={{ scale: 0.9, opacity: 0.7 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.9 }}
            />
            {[
              [46, 36, 2],
              [152, 34, 2.2],
              [142, 86, 1.8],
              [56, 84, 1.7],
              [70, 24, 1.4],
              [132, 22, 1.5],
            ].map(([cx, cy, r], i) => (
              <motion.circle
                key={i}
                cx={cx}
                cy={cy}
                r={r}
                fill="#f8f5ef"
                animate={{ opacity: [0.35, 1, 0.35] }}
                transition={{ duration: 2.6 + i * 0.3, repeat: Infinity }}
              />
            ))}
          </g>
        )}

        {visualKey === "fading-moon" && (
          <g>
            <motion.circle
              cx="100"
              cy="60"
              r="46"
              fill="url(#svMoonGlow)"
              animate={{ opacity: [0.75, 0.18] }}
              transition={{ duration: 2.2, ease: "easeInOut" }}
            />
            <motion.circle
              cx="100"
              cy="60"
              r="27"
              fill="url(#svMoonBody)"
              animate={{ opacity: [0.9, 0.24] }}
              transition={{ duration: 2.2, ease: "easeInOut" }}
            />
            <circle
              cx="100"
              cy="60"
              r="27"
              fill="none"
              stroke="rgba(232,206,154,0.28)"
              strokeWidth="1"
            />
          </g>
        )}

        {visualKey === "tiny-star" && (
          <g>
            <motion.circle
              cx="100"
              cy="60"
              r="18"
              fill="url(#svGoldGlow)"
              animate={{ scale: [0.85, 1.25, 0.85], opacity: [0.35, 0.85, 0.35] }}
              transition={{ duration: 2.8, repeat: Infinity }}
            />
            <motion.path
              d="M100 47 L102.2 57.8 L113 60 L102.2 62.2 L100 73 L97.8 62.2 L87 60 L97.8 57.8 Z"
              fill="#fff9ea"
              animate={{ scale: [0.92, 1.08, 0.92], opacity: [0.75, 1, 0.75] }}
              transition={{ duration: 2.2, repeat: Infinity }}
              style={{ transformOrigin: "100px 60px" }}
            />
          </g>
        )}

        {visualKey === "crescent-lit" && (
          <g>
            <circle cx="94" cy="60" r="46" fill="url(#svMoonGlow)" opacity="0.65" />
            <circle cx="100" cy="60" r="28" fill="#13192e" />
            <motion.circle
              cx="100"
              cy="60"
              r="28"
              fill="url(#svMoonBody)"
              mask="url(#svCrescentMask)"
              initial={{ opacity: 0.2 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1.8, ease: "easeOut" }}
            />
            <circle
              cx="100"
              cy="60"
              r="28"
              fill="none"
              stroke="rgba(232,206,154,0.3)"
              strokeWidth="0.9"
            />
          </g>
        )}

        {visualKey === "dark-moon" && (
          <g>
            <circle cx="100" cy="60" r="28" fill="#0b1020" />
            <motion.circle
              cx="100"
              cy="60"
              r="28"
              fill="none"
              stroke="#e8ce9a"
              strokeWidth="1"
              strokeDasharray="3 4"
              animate={{ opacity: [0.35, 0.75, 0.35] }}
              transition={{ duration: 3, repeat: Infinity }}
            />
            <circle cx="100" cy="60" r="24" fill="none" stroke="rgba(196,181,253,0.12)" strokeWidth="0.8" />
          </g>
        )}

        {visualKey === "golden-spark" && (
          <g>
            <motion.circle
              cx="100"
              cy="60"
              r="42"
              fill="url(#svGoldGlow)"
              initial={{ scale: 0.3, opacity: 0 }}
              animate={{ scale: [0.7, 1.12, 0.88], opacity: [0.45, 0.9, 0.6] }}
              transition={{ duration: 2.6, repeat: Infinity }}
            />
            <motion.circle
              cx="100"
              cy="60"
              r="14"
              fill="none"
              stroke="rgba(232,206,154,0.5)"
              strokeWidth="1"
              animate={{ r: [10, 34], opacity: [0.85, 0] }}
              transition={{ duration: 2.2, repeat: Infinity }}
            />
            <circle cx="100" cy="60" r="6" fill="#fff6d6" />
          </g>
        )}

        {visualKey === "light-to-moon" && (
          <g>
            <motion.circle
              cx="126"
              cy="58"
              r="46"
              fill="url(#svMoonGlow)"
              initial={{ opacity: 0.2 }}
              animate={{ opacity: [0.25, 0.95] }}
              transition={{ duration: 2, ease: "easeOut" }}
            />
            {/* Moon being illuminated */}
            <circle cx="126" cy="58" r="25" fill="#141a30" />
            <motion.circle
              cx="126"
              cy="58"
              r="25"
              fill="url(#svMoonBody)"
              initial={{ opacity: 0.15 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 2, delay: 0.4 }}
            />
            {/* Light beam trail */}
            <motion.path
              d="M44 82 Q78 62 114 58"
              fill="none"
              stroke="#e8ce9a"
              strokeWidth="1.6"
              strokeDasharray="4 4"
              initial={{ pathLength: 0, opacity: 0.2 }}
              animate={{ pathLength: 1, opacity: 0.8 }}
              transition={{ duration: 1.5, ease: "easeOut" }}
            />
            {/* Traveling golden orb */}
            <motion.circle
              cy="78"
              r="5.5"
              fill="#fff3c9"
              initial={{ cx: 44, cy: 82 }}
              animate={{ cx: [44, 78, 114], cy: [82, 66, 58] }}
              transition={{ duration: 1.8, ease: "easeInOut" }}
            />
          </g>
        )}

        {visualKey === "stars-awaken" && (
          <g>
            <circle cx="100" cy="60" r="56" fill="url(#svGoldGlow)" opacity="0.35" />
            {[
              [28, 30, 1.8], [52, 22, 2.2], [78, 36, 1.5], [100, 18, 2.6], [126, 30, 2],
              [154, 24, 1.8], [174, 42, 2.1], [38, 66, 1.9], [64, 58, 2.4], [100, 56, 3],
              [138, 60, 2.2], [164, 74, 1.7], [46, 94, 2.1], [82, 88, 1.6], [116, 94, 2.3],
              [148, 92, 1.9], [72, 46, 1.3], [118, 44, 1.4], [88, 72, 1.5], [128, 78, 1.3],
            ].map(([cx, cy, r], i) => (
              <motion.circle
                key={i}
                cx={cx}
                cy={cy}
                r={r}
                fill={i % 3 === 0 ? "#e8ce9a" : i % 4 === 0 ? "#f7c6d9" : "#fffbf2"}
                initial={{ opacity: 0, scale: 0.4 }}
                animate={{ opacity: [0.35, 1, 0.55], scale: 1 }}
                transition={{
                  delay: i * 0.06,
                  duration: 2.2,
                  repeat: Infinity,
                  repeatType: "mirror",
                }}
              />
            ))}
          </g>
        )}

        {visualKey === "lit-house" && (
          <g>
            {/* Subtle hill */}
            <path d="M20 98 Q100 84 180 98" fill="#11182c" stroke="rgba(232,206,154,0.22)" strokeWidth="1" />
            {/* Tiny stars overhead */}
            {[[42, 28], [156, 26], [134, 40], [66, 36], [100, 18]].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r={i === 4 ? 2.2 : 1.5} fill="#f8f5ef" opacity="0.85" />
            ))}
            {/* Warm glow behind house */}
            <motion.ellipse
              cx="100"
              cy="76"
              rx="42"
              ry="24"
              fill="url(#svGoldGlow)"
              initial={{ opacity: 0.15 }}
              animate={{ opacity: [0.35, 0.65, 0.45] }}
              transition={{ duration: 2.8, repeat: Infinity }}
            />
            {/* House body */}
            <rect x="76" y="64" width="48" height="30" rx="2" fill="#19213a" stroke="rgba(232,206,154,0.55)" strokeWidth="1.2" />
            {/* Roof */}
            <path d="M68 65 L100 42 L132 65 Z" fill="#222c4a" stroke="rgba(232,206,154,0.65)" strokeWidth="1.2" strokeLinejoin="round" />
            {/* Door */}
            <rect x="95" y="77" width="10" height="17" rx="1.5" fill="#e8ce9a" opacity="0.82" />
            {/* Glowing windows */}
            <motion.rect
              x="81"
              y="72"
              width="9"
              height="9"
              rx="1.2"
              fill="#ffe4a3"
              initial={{ opacity: 0.1 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1.4, delay: 0.2 }}
            />
            <motion.rect
              x="110"
              y="72"
              width="9"
              height="9"
              rx="1.2"
              fill="#ffe4a3"
              initial={{ opacity: 0.1 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1.4, delay: 0.45 }}
            />
          </g>
        )}

        {visualKey === "warm-heart" && (
          <g>
            <motion.circle
              cx="100"
              cy="58"
              r="50"
              fill="url(#svHeartGlow)"
              animate={{ scale: [0.9, 1.12, 0.9], opacity: [0.55, 0.9, 0.55] }}
              transition={{ duration: 2.8, repeat: Infinity }}
              style={{ transformOrigin: "100px 58px" }}
            />
            <motion.path
              d="M100 84 C100 84 68 64 68 45 C68 35 76 28 85 28 C92 28 97 32 100 37 C103 32 108 28 115 28 C124 28 132 35 132 45 C132 64 100 84 100 84 Z"
              fill="rgba(247,198,217,0.85)"
              stroke="#ffe7ef"
              strokeWidth="1.2"
              animate={{ scale: [0.96, 1.04, 0.96] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
              style={{ transformOrigin: "100px 56px" }}
            />
          </g>
        )}

        {visualKey === "smile-constellation" && (
          <g>
            <circle cx="100" cy="60" r="52" fill="url(#svGoldGlow)" opacity="0.28" />
            {/* Smile constellation line */}
            <motion.path
              d="M52 62 L72 78 L100 86 L128 78 L148 62"
              fill="none"
              stroke="rgba(232,206,154,0.58)"
              strokeWidth="1.2"
              strokeDasharray="3 3"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.5, ease: "easeOut" }}
            />
            {/* Eyes */}
            {[[76, 40], [124, 40]].map(([cx, cy], i) => (
              <motion.circle
                key={`e-${i}`}
                cx={cx}
                cy={cy}
                r="3.2"
                fill="#fff6dc"
                animate={{ opacity: [0.65, 1, 0.65] }}
                transition={{ duration: 2.2, repeat: Infinity, delay: i * 0.3 }}
              />
            ))}
            {/* Smile stars */}
            {[[52, 62], [72, 78], [100, 86], [128, 78], [148, 62]].map(([cx, cy], i) => (
              <motion.circle
                key={`s-${i}`}
                cx={cx}
                cy={cy}
                r={i === 2 ? 3 : 2.3}
                fill="#e8ce9a"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.25 + i * 0.16 }}
              />
            ))}
          </g>
        )}

        {visualKey === "bright-star-crowd" && (
          <g>
            {[
              [28, 34], [48, 76], [62, 26], [78, 86], [122, 24],
              [142, 84], [162, 34], [174, 70], [42, 54], [156, 56],
              [84, 38], [116, 74], [66, 62], [134, 44],
            ].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r={1.4 + (i % 2) * 0.4} fill="#f8f5ef" opacity="0.48" />
            ))}
            <circle cx="100" cy="56" r="34" fill="url(#svGoldGlow)" opacity="0.72" />
            <motion.path
              d="M100 38 L103 53 L118 56 L103 59 L100 74 L97 59 L82 56 L97 53 Z"
              fill="#fff8e0"
              animate={{ scale: [0.92, 1.08, 0.92] }}
              transition={{ duration: 2.2, repeat: Infinity }}
              style={{ transformOrigin: "100px 56px" }}
            />
          </g>
        )}

        {visualKey === "star-center" && (
          <g>
            <motion.circle
              cx="100"
              cy="60"
              r="48"
              fill="url(#svGoldGlow)"
              initial={{ scale: 0.4, opacity: 0.3 }}
              animate={{ scale: 1.05, opacity: 0.92 }}
              transition={{ duration: 1.2 }}
            />
            <motion.g
              initial={{ x: -34, y: -12, scale: 0.7 }}
              animate={{ x: 0, y: 0, scale: 1.15 }}
              transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: "100px 60px" }}
            >
              <path
                d="M100 39 L103.5 56.5 L121 60 L103.5 63.5 L100 81 L96.5 63.5 L79 60 L96.5 56.5 Z"
                fill="#fffaf0"
              />
            </motion.g>
          </g>
        )}

        {visualKey === "golden-flower" && (
          <g transform="translate(100, 62)">
            <circle cx="0" cy="0" r="48" fill="url(#svGoldGlow)" opacity="0.48" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
              <motion.ellipse
                key={angle}
                cx="0"
                cy="-18"
                rx="7"
                ry="16"
                fill={i % 2 === 0 ? "rgba(232,206,154,0.82)" : "rgba(247,198,217,0.6)"}
                stroke="rgba(255,248,225,0.45)"
                strokeWidth="0.8"
                transform={`rotate(${angle})`}
                initial={{ scale: 0.25, opacity: 0.2 }}
                animate={{ scale: 1, opacity: 0.95 }}
                transition={{ duration: 1.4, delay: i * 0.08, ease: "easeOut" }}
              />
            ))}
            <circle cx="0" cy="0" r="7.5" fill="#fff7dd" />
          </g>
        )}

        {visualKey === "twin-stars" && (
          <g>
            <circle cx="80" cy="60" r="28" fill="url(#svGoldGlow)" opacity="0.6" />
            <circle cx="122" cy="56" r="28" fill="url(#svHeartGlow)" opacity="0.6" />
            <motion.line
              x1="82"
              y1="60"
              x2="120"
              y2="56"
              stroke="rgba(232,206,154,0.5)"
              strokeWidth="1"
              strokeDasharray="3 3"
              animate={{ opacity: [0.25, 0.85, 0.25] }}
              transition={{ duration: 2.6, repeat: Infinity }}
            />
            <motion.path
              d="M80 46 L82.4 57.6 L94 60 L82.4 62.4 L80 74 L77.6 62.4 L66 60 L77.6 57.6 Z"
              fill="#fff6d6"
              animate={{ scale: [0.92, 1.06, 0.92] }}
              transition={{ duration: 2.4, repeat: Infinity }}
              style={{ transformOrigin: "80px 60px" }}
            />
            <motion.path
              d="M122 44 L124.2 53.8 L134 56 L124.2 58.2 L122 68 L119.8 58.2 L110 56 L119.8 53.8 Z"
              fill="#ffe4ee"
              animate={{ scale: [0.92, 1.06, 0.92] }}
              transition={{ duration: 2.4, delay: 0.4, repeat: Infinity }}
              style={{ transformOrigin: "122px 56px" }}
            />
          </g>
        )}

        {visualKey === "radiant-moon" && (
          <g>
            <motion.circle
              cx="100"
              cy="60"
              r="58"
              fill="url(#svGoldGlow)"
              animate={{ scale: [0.95, 1.06, 0.95], opacity: [0.65, 1, 0.65] }}
              transition={{ duration: 3.4, repeat: Infinity }}
              style={{ transformOrigin: "100px 60px" }}
            />
            <circle cx="100" cy="60" r="29" fill="url(#svMoonBody)" />
            <circle cx="89" cy="51" r="6" fill="#d3c5aa" opacity="0.25" />
            <circle cx="112" cy="64" r="7" fill="#c9ba9d" opacity="0.22" />
            {[
              [34, 34, 2.2], [166, 36, 2.2], [44, 88, 1.8], [156, 86, 1.9],
              [62, 22, 1.6], [138, 20, 1.7], [100, 14, 2.4], [24, 62, 1.5], [176, 62, 1.5],
            ].map(([cx, cy, r], i) => (
              <motion.circle
                key={i}
                cx={cx}
                cy={cy}
                r={r}
                fill={i % 2 === 0 ? "#ffeec2" : "#f8f5ef"}
                animate={{ opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 2.1 + i * 0.2, repeat: Infinity }}
              />
            ))}
          </g>
        )}
      </svg>
    </div>
  );
}
