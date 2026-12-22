"use client";

import { siteConfig } from "@/data/siteConfig";
import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SurpriseQuiz } from "@/components/SurpriseQuiz";
import { VideoReveal } from "@/components/VideoReveal";

export default function SurprisePage() {
  const [showVideo, setShowVideo] = useState(false);

  // This short clip fits in memory. Fetch once during the quiz so playback
  // and seeking work without further range requests on slow connections.
  const [clip, setClip] = useState<string>();
  useEffect(() => {
    const controller = new AbortController();
    let localUrl: string | undefined;
    const timeout = window.setTimeout(() => controller.abort(), 30000);
    async function prepare() {
      try {
        const response = await fetch(siteConfig.assets.video, { signal: controller.signal });
        if (!response.ok) throw new Error("Video unavailable");
        const blob = await response.blob();
        if (controller.signal.aborted) return;
        localUrl = URL.createObjectURL(blob);
        setClip(localUrl);
      } catch {
        // Let the native player retry via HTTP if prefetch fails.
        if (!disposed) setClip(siteConfig.assets.video);
      } finally {
        window.clearTimeout(timeout);
      }
    }
    let disposed = false;
    void prepare();
    return () => {
      disposed = true;
      window.clearTimeout(timeout);
      controller.abort();
      if (localUrl) URL.revokeObjectURL(localUrl);
    };
  }, []);

  return (
    <AnimatePresence mode="wait">
      {!showVideo ? (
        <motion.div
          key="quiz"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.45 }}
        >
          <SurpriseQuiz onOpenSurprise={() => setShowVideo(true)} />
        </motion.div>
      ) : (
        <motion.div
          key="video"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65 }}
        >
          <VideoReveal clip={clip} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
