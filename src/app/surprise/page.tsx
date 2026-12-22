"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SurpriseQuiz } from "@/components/SurpriseQuiz";
import { VideoReveal } from "@/components/VideoReveal";

export default function SurprisePage() {
  const [showVideo, setShowVideo] = useState(false);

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
          <VideoReveal />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
