"use client";

import React from "react";
import { siteConfig } from "@/data/siteConfig";
import { withBasePath } from "@/utils/assetPath";
import { AnimatedMoon } from "./AnimatedMoon";
import { PhotoFrame } from "./PhotoFrame";
import styles from "./BirthdayHero.module.css";

export function BirthdayHero() {
  return (
    <section className="relative mx-auto flex min-h-[94dvh] w-full max-w-6xl flex-col items-center justify-center gap-9 px-6 pt-32 pb-10 text-center md:flex-row-reverse md:gap-[7vw] md:pb-16 md:text-left">
      <div className={styles.portrait}>
        <div className={styles.arch}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={withBasePath("/images/sunshine.webp")} alt="Priyaa smiling in the sunlight in a navy and red saree"
            width={800} height={1067} decoding="async" className="h-full w-full object-cover" />
        </div>
        <div className={styles.orbit} aria-hidden="true"><i /></div>
        <div className="absolute -right-6 top-[6%]"><AnimatedMoon size={66} illumination={1} /></div>
        <span aria-hidden className={styles.star}>✦</span>
      </div>
      <div className="flex flex-col items-center md:items-start">
        <h1 className="font-display text-[clamp(2.1rem,5vw,4.35rem)] leading-[1.08] tracking-tight text-moonlight">
          <span className="block">{siteConfig.hero.headingPrefix}</span>
          <span className="mt-1 inline-flex items-baseline gap-3">
            <span className="font-handwriting text-[1.32em] text-champagne">{siteConfig.hero.headingName}</span>
            <span className="text-[0.56em]">{siteConfig.hero.headingHeart}</span>
          </span>
        </h1>
        <p className="mt-4 whitespace-pre-line font-emotional text-[clamp(1.15rem,2vw,1.55rem)] leading-relaxed text-moonlight/85">
          {siteConfig.hero.subtitle}
        </p>
        <div className="mt-6 md:mt-9"><PhotoFrame /></div>
      </div>
    </section>
  );
}
