"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { LetterEnvelope } from "@/components/LetterEnvelope";
import { BirthdayLetter } from "@/components/BirthdayLetter";
import { FinalCelebration } from "@/components/FinalCelebration";
import { siteConfig } from "@/data/siteConfig";
import { useProgress } from "@/hooks/useProgress";

type LetterStage = "envelope" | "letter" | "celebration";

export default function OneLastThingPage() {
  const router = useRouter();
  const { hydrated, isUnlocked, showToast, updateProgress, setSkyMood } =
    useProgress();
  const letterUnlocked = isUnlocked("letter");
  const messageUnlocked = isUnlocked("message");

  const [stage, setStage] = useState<LetterStage>("envelope");

  useEffect(() => {
    if (hydrated && !letterUnlocked) {
      showToast(
        messageUnlocked
          ? siteConfig.lockedLetterMessage
          : siteConfig.lockedMessage,
        "playful"
      );
      router.replace(messageUnlocked ? "/my-message" : "/surprise");
    }
  }, [hydrated, letterUnlocked, messageUnlocked, showToast, router]);

  useEffect(() => {
    if (!letterUnlocked) return;
    if (stage === "envelope") {
      setSkyMood({ brightness: 0.72, warmth: 0.45, dimmed: false, constellationMode: false });
    } else if (stage === "letter") {
      setSkyMood({ brightness: 0.94, warmth: 0.78, dimmed: false, constellationMode: false });
    }
  }, [stage, letterUnlocked, setSkyMood]);

  if (!hydrated || !letterUnlocked) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center px-6 text-center">
        <p className="font-handwriting text-[1.35rem] text-champagne/75">
          Just a second, birthday girl...
        </p>
      </div>
    );
  }

  return (
    <AnimatePresence mode="wait">
      {stage === "envelope" && (
        <motion.div
          key="envelope"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 0.97 }}
          transition={{ duration: 0.55 }}
        >
          <LetterEnvelope
            onOpened={() => {
              updateProgress({ letterOpened: true });
              setStage("letter");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </motion.div>
      )}

      {stage === "letter" && (
        <motion.div
          key="letter"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.6 }}
        >
          <BirthdayLetter
            onFinalWish={() => {
              setStage("celebration");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </motion.div>
      )}

      {stage === "celebration" && (
        <motion.div
          key="celebration"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7 }}
        >
          <FinalCelebration
            onReadAgain={() => {
              setStage("letter");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
