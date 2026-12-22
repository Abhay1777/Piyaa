"use client";

import React from "react";
import { motion } from "framer-motion";
import { siteConfig } from "@/data/siteConfig";
import { AnimatedMoon } from "./AnimatedMoon";
import { PhotoFrame } from "./PhotoFrame";
import { DancingCat } from "./DancingCat";

export function BirthdayHero() {
  return (
    <section className="relative mx-auto flex min-h-[calc(100dvh-5rem)] w-full max-w-4xl flex-col items-center justify-center px-5 pt-28 pb-12 text-center sm:px-8 sm:pt-32 md:pb-16">
      {/* Subtle hero moon positioned gracefully above/right */}
      <motion.div
        initial={{ opacity: 0, scale: 0.88 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        className="mb-6 flex justify-center sm:mb-7"
      >
        <AnimatedMoon size={102} illumination={1} />
      </motion.div>

      {/* Main Heading */}
      <motion.h1
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        className="font-display text-[clamp(2.3rem,8vw,4.35rem)] font-medium leading-[1.08] tracking-tight text-moonlight"
      >
        <span className="block">{siteConfig.hero.headingPrefix}</span>
        <span className="mt-1 inline-flex items-baseline justify-center gap-2.5">
          <span className="font-handwriting text-[1.18em] font-semibold tracking-normal text-champagne drop-shadow-[0_0_24px_rgba(232,206,154,0.28)]">
            {siteConfig.hero.headingName}
          </span>
          <span className="text-[0.68em] align-middle">{siteConfig.hero.headingHeart}</span>
        </span>
      </motion.h1>

      {/* Subtitle */}
      <motion.p
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.85, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="mt-5 max-w-md whitespace-pre-line font-emotional text-[clamp(1.2rem,4vw,1.5rem)] leading-relaxed text-moonlight/84"
      >
        {siteConfig.hero.subtitle}
      </motion.p>

      {/* Delicate divider */}
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        animate={{ scaleX: 1, opacity: 1 }}
        transition={{ duration: 0.9, delay: 0.55 }}
        aria-hidden="true"
        className="my-10 h-px w-24 bg-gradient-to-r from-transparent via-champagne/60 to-transparent sm:my-12"
      />

      {/* Photo + Initial Dancing Cat companion beside her photograph */}
      <div className="relative flex w-full flex-col items-center justify-center md:flex-row md:items-end md:justify-center md:gap-8">
        <PhotoFrame />

        {/* Side companion intro cat visible right beside the polaroid on desktop/tablet;
            sticky corner cat remains available everywhere while scrolling */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.75, delay: 0.25 }}
          className="mt-6 flex flex-col items-center md:mt-0 md:mb-6"
        >
          <DancingCat inlineMode sizeClass="w-[82px] h-[82px] sm:w-[94px] sm:h-[94px]" />
          <p className="mt-1 font-handwriting text-[0.95rem] text-moonlight/48">
            psst... tap me
          </p>
        </motion.div>
      </div>
    </section>
  );
}
