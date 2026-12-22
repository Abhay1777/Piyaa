"use client";

import React from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { letterData } from "@/data/letter";
import { siteConfig } from "@/data/siteConfig";
import { useProgress } from "@/hooks/useProgress";

interface BirthdayLetterProps {
  onFinalWish: () => void;
}

export function BirthdayLetter({ onFinalWish }: BirthdayLetterProps) {
  const { showToast } = useProgress();

  return (
    <motion.section
      initial={{ opacity: 0, y: 36, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto w-full max-w-2xl px-4 pt-26 pb-20 sm:px-8 sm:pt-30"
    >
      <article className="paper-texture-ivory relative overflow-hidden rounded-2xl border border-[#dfd0b4] px-6 py-10 text-[#26201a] shadow-[0_32px_90px_rgba(3,5,14,0.68),0_0_50px_rgba(232,206,154,0.16)] sm:rounded-3xl sm:px-12 sm:py-14">
        {/* Delicate stationery inner gold frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 rounded-xl border border-[#cfb88e]/45 sm:inset-4 sm:rounded-2xl"
        />

        {/* Subtle corner botanical flourish */}
        <div aria-hidden="true" className="mb-5 flex items-center justify-center gap-2 text-[#a78958]/70">
          <span className="h-px w-10 bg-current" />
          <span className="text-xs">✦</span>
          <span className="h-px w-10 bg-current" />
        </div>

        {/* Letter Heading */}
        <header className="relative z-10 mb-8 text-center">
          <h1 className="font-display text-[clamp(1.85rem,6vw,2.65rem)] font-medium leading-[1.15] text-[#221c16]">
            <span className="block">{letterData.headingLine1}</span>
            <span className="mt-1 block font-handwriting text-[1.22em] font-semibold text-[#7a5a32]">
              {letterData.headingLine2}
            </span>
          </h1>
        </header>

        {/* Letter Body */}
        <div className="relative z-10 space-y-5 font-emotional text-[clamp(1.18rem,3.9vw,1.35rem)] leading-[1.72] text-[#2c251e]">
          <p className="font-handwriting text-[1.6rem] text-[#5e4425]">
            {letterData.salutation}
          </p>

          {letterData.paragraphs.map((para, idx) => (
            <p key={idx} className="whitespace-pre-line">
              {para}
            </p>
          ))}

          {/* Signature block with Easter Egg */}
          <div className="pt-4">
            <p className="font-emotional text-[1.22rem] text-[#4d3f31]">
              {letterData.signOff}
            </p>
            <button
              type="button"
              onClick={() => showToast(siteConfig.easterEggs.signature, "egg")}
              aria-label="Tap Abhay's signature"
              className="mt-1 inline-block cursor-pointer rounded-md bg-transparent px-1 py-0.5 font-handwriting text-[2.25rem] font-semibold leading-none text-[#6e4f2b] underline-offset-8 transition hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a78958]/60"
            >
              {letterData.signature}
            </button>
          </div>

          {/* PostScript */}
          <div className="mt-6 border-t border-[#d4c2a1]/65 pt-5">
            <p className="whitespace-pre-line font-emotional text-[1.1rem] italic leading-relaxed text-[#574839]">
              {letterData.postScript}
            </p>
          </div>
        </div>
      </article>

      {/* Final Wish Button */}
      <div className="mt-10 flex justify-center">
        <motion.button
          type="button"
          onClick={onFinalWish}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full border border-champagne/75 bg-champagne/18 px-8 py-3 font-handwriting text-[1.45rem] text-moonlight shadow-[0_0_34px_rgba(232,206,154,0.28)] transition hover:border-champagne hover:bg-champagne/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
        >
          <Sparkles className="h-4 w-4 text-champagne" />
          <span>{letterData.finalWishCta}</span>
        </motion.button>
      </div>
    </motion.section>
  );
}
