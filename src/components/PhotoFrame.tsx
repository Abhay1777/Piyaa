"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Maximize2, X } from "lucide-react";
import { siteConfig } from "@/data/siteConfig";

export function PhotoFrame() {
  const [imgFailed, setImgFailed] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen]);

  return (
    <>
      <motion.figure
        initial={{ opacity: 0, y: 26, rotate: -4.5, scale: 0.94 }}
        whileInView={{ opacity: 1, y: 0, rotate: -2, scale: 1 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="relative mx-auto w-[min(270px,78vw)] sm:w-[300px]"
      >
        {/* Subtle moonlight glow behind polaroid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-6 rounded-[2rem] bg-[radial-gradient(circle,rgba(232,206,154,0.16)_0%,rgba(196,181,253,0.08)_50%,transparent_75%)] blur-xl"
        />

        {/* Subtle tape strip accent */}
        <div
          aria-hidden="true"
          className="absolute -top-3 left-1/2 z-20 h-6 w-20 -translate-x-1/2 rotate-[2deg] rounded-[2px] border border-champagne/25 bg-[#e8ce9a]/22 backdrop-blur-[2px]"
        />

        <div className="animate-soft-float relative z-10 rounded-[6px] bg-[#f8f5ef] p-3 pb-5 shadow-[0_24px_60px_rgba(3,5,14,0.68),0_2px_10px_rgba(0,0,0,0.3)] sm:p-3.5 sm:pb-6">
          <button
            type="button"
            onClick={() => {
              if (!imgFailed) setLightboxOpen(true);
            }}
            aria-label={
              imgFailed
                ? siteConfig.hero.photoCaption
                : "View Priyaa's photo in fullscreen"
            }
            className="group relative block w-full overflow-hidden rounded-[3px] bg-[#11172a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
          >
            {!imgFailed ? (
              <div className="relative aspect-[4/5] w-full overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={siteConfig.assets.photo}
                  alt={siteConfig.hero.photoAlt}
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover object-top transition duration-700 group-hover:scale-[1.03]"
                />
                <span className="absolute bottom-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-midnight/55 text-moonlight/90 opacity-0 backdrop-blur-sm transition group-hover:opacity-100">
                  <Maximize2 className="h-3.5 w-3.5" />
                </span>
              </div>
            ) : (
              <div className="flex aspect-[4/5] w-full flex-col items-center justify-center gap-3.5 bg-[radial-gradient(ellipse_at_50%_30%,#1a2342_0%,#0d1326_100%)] px-6 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full border border-champagne/30 bg-champagne/10">
                  <Heart
                    className="h-6 w-6 text-blush/90"
                    fill="rgba(247,198,217,0.35)"
                    strokeWidth={1.6}
                  />
                </div>
                <div className="space-y-1">
                  <p className="font-handwriting text-[1.28rem] text-moonlight/90">
                    {siteConfig.hero.missingPhotoHint}
                  </p>
                  <p className="font-ui text-[0.68rem] tracking-wide text-moonlight/45">
                    Add public/images/priya.jpg
                  </p>
                </div>
              </div>
            )}
          </button>

          <figcaption className="mt-3.5 text-center font-handwriting text-[1.45rem] leading-none text-[#1f2438]">
            {siteConfig.hero.photoCaption}
          </figcaption>
        </div>
      </motion.figure>

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {lightboxOpen && !imgFailed && (
          <motion.div
            key="photo-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label="Fullscreen photograph of Priyaa"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-[#04060e]/92 p-4 backdrop-blur-md sm:p-8"
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close photo view"
              className="absolute right-4 top-[max(1rem,env(safe-area-inset-top))] flex h-10 w-10 items-center justify-center rounded-full border border-moonlight/20 bg-deepspace/70 text-moonlight transition hover:border-champagne/60 hover:text-champagne focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-champagne"
            >
              <X className="h-5 w-5" />
            </button>

            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[84dvh] max-w-[92vw] rounded-lg bg-[#f8f5ef] p-2.5 pb-4 shadow-[0_24px_80px_rgba(0,0,0,0.75)] sm:p-3.5 sm:pb-5"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={siteConfig.assets.photo}
                alt={siteConfig.hero.photoAlt}
                className="max-h-[72dvh] max-w-[85vw] rounded-[3px] object-contain"
              />
              <p className="mt-2.5 text-center font-handwriting text-[1.4rem] text-[#1f2438]">
                {siteConfig.hero.photoCaption}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
