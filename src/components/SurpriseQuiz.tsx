"use client";

import { withBasePath } from "@/utils/assetPath";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";
import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Gift, ShieldCheck } from "lucide-react";
import { quizData, type QuizOption } from "@/data/quiz";
import { useProgress } from "@/hooks/useProgress";
import { HeartGame } from "./HeartGame";
import { cn } from "@/utils/cn";

interface SurpriseQuizProps {
  onOpenSurprise: () => void;
}

const DODGE_OFFSETS = [
  { x: 46, y: -12 },
  { x: -42, y: 10 },
];

export function SurpriseQuiz({ onOpenSurprise }: SurpriseQuizProps) {
  const still = useReducedMotionSafe();
  const { updateProgress, setCatMuted } = useProgress();
  React.useEffect(() => {
    const small = window.matchMedia("(max-width: 900px)");
    const sync = () => setCatMuted(small.matches);
    sync();
    small.addEventListener("change", sync);
    return () => {
      small.removeEventListener("change", sync);
      setCatMuted(false);
    };
  }, [setCatMuted]);
  const [stage, setStage] = useState<0 | 1 | 2 | 3>(0); // 0=Q1, 1=Q2, 2=HeartGame, 3=Verified
  const [selectedOption, setSelectedOption] = useState<QuizOption | null>(null);
  const [dodgeCount, setDodgeCount] = useState(0);
  const [dodgePos, setDodgePos] = useState({ x: 0, y: 0 });
  const [verifyStep, setVerifyStep] = useState(0);
  const [openingBox, setOpeningBox] = useState(false);

  useEffect(() => {
    if (stage !== 3) return;
    setVerifyStep(0);
    const t1 = window.setTimeout(() => setVerifyStep(1), 700);
    const t2 = window.setTimeout(() => setVerifyStep(2), 1450);
    const t3 = window.setTimeout(() => setVerifyStep(3), 2150);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [stage]);

  const handleOptionClick = (opt: QuizOption) => {
    // Challenge 2 Option D playfully dodges TWICE inside its container, then allows selection
    if (opt.isDodging && dodgeCount < 2 && !selectedOption) {
      const offset = DODGE_OFFSETS[dodgeCount];
      setDodgePos(offset);
      setDodgeCount((c) => c + 1);
      return;
    }

    setDodgePos({ x: 0, y: 0 });
    setSelectedOption(opt);
  };

  const handleNext = () => {
    setSelectedOption(null);
    setDodgeCount(0);
    setDodgePos({ x: 0, y: 0 });
    if (stage === 0) {
      setStage(1);
    } else if (stage === 1) {
      setStage(2);
    }
  };

  const handleHeartComplete = () => {
    updateProgress({ quizCompleted: true });
    setStage(3);
  };

  const handleOpenBox = () => {
    if (openingBox) return;
    setOpeningBox(true);
    window.setTimeout(() => {
      onOpenSurprise();
    }, 650);
  };

  const currentQuestion = stage === 0 || stage === 1 ? quizData.questions[stage] : null;

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col items-center justify-center gap-6 px-5 pt-28 pb-16 text-center sm:px-8 sm:pt-32 md:min-h-dvh md:flex-row md:gap-14">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="flex w-full items-center gap-5 text-left md:w-[40%] md:flex-col md:text-center"
      >
        <motion.figure
          initial={still ? false : { opacity: 0, rotate: -13, x: -24 }}
          animate={{ opacity: 1, rotate: stage === 3 ? 2 : -4, x: 0 }}
          transition={{ type: "spring", stiffness: 95, damping: 16 }}
          className="relative w-[30%] max-w-[202px] shrink-0 rounded-sm bg-[#fff7e6] p-1.5 pb-2 shadow-xl md:w-[68%] md:p-2.5"
        >
          <span aria-hidden className="absolute -top-2 left-1/2 z-10 h-4 w-1/2 -translate-x-1/2 rotate-3 bg-[#e5c99fb0]" />
          <motion.img src={withBasePath("/images/garden.webp")} alt="Priyaa in a purple saree beside the flowers"
            width={640} height={853} className="block w-full" />
          <figcaption className="pt-1 font-handwriting text-[clamp(0.95rem,2vw,1.45rem)] leading-tight text-[#523557]">Piyaa ♡</figcaption>
          {stage === 3 && <motion.span aria-hidden initial={still ? false : {scale:2,opacity:0}} animate={{scale:1,opacity:1}}
            className="absolute -right-2 bottom-3 rounded-full border-2 border-white bg-[#286052] p-1.5 text-white"><Check size={20}/></motion.span>}
        </motion.figure>
        <div>
        <div className="mx-auto mb-3 hidden items-center gap-1.5 sm:inline-flex rounded-full border border-champagne/25 bg-deepspace/70 px-3.5 py-1 text-[0.7rem] uppercase tracking-[0.14em] text-champagne/90">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>Birthday Security Check</span>
        </div>

        <h1 className="font-display text-[clamp(1.42rem,4vw,2.25rem)] font-medium leading-tight text-moonlight">
          {quizData.title.replace("! 👀", "!\u00a0👀")}
        </h1>
        <p className="mt-2.5 sm:whitespace-pre-line font-emotional text-[clamp(1rem,2.2vw,1.25rem)] leading-relaxed text-moonlight/76">
          {quizData.subtitle}
        </p>
        {stage < 3 && (
          <p className="mt-2 font-handwriting text-[1.25rem] text-champagne">
            {quizData.prompt}
          </p>
        )}
        </div>
      </motion.div>
      <div className="flex w-full max-w-lg flex-col items-center">
      {/* Progress dots */}
      {stage < 3 && (
        <div className="mb-6 flex items-center gap-2" aria-label={`Step ${stage + 1} of 3`}>
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className={cn(
                "h-1.5 rounded-full transition-all duration-300",
                i === stage
                  ? "w-7 bg-champagne"
                  : i < stage
                  ? "w-3 bg-champagne/65"
                  : "w-2 bg-moonlight/20"
              )}
            />
          ))}
        </div>
      )}

      {/* Main Card */}
      <div className="w-full overflow-hidden rounded-3xl border border-champagne/22 bg-[#0d1326]/78 p-5 shadow-[0_20px_60px_rgba(3,5,14,0.52)] backdrop-blur-md sm:p-8">
        <AnimatePresence mode="wait">
          {/* Challenge 1 & 2 */}
          {currentQuestion && (
            <motion.div
              key={currentQuestion.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35 }}
            >
              <p className="mb-1 text-[0.7rem] font-medium uppercase tracking-[0.16em] text-lavender/75">
                Challenge {stage + 1} of 3
              </p>
              <h2 className="font-display text-[clamp(1.28rem,4.4vw,1.62rem)] font-medium leading-snug text-moonlight">
                {currentQuestion.question}
              </h2>

              {/* Options */}
              <div className="relative mt-6 grid gap-3">
                {currentQuestion.options.map((opt) => {
                  const isSelected = selectedOption?.id === opt.id;
                  const isDodgingBtn = Boolean(opt.isDodging);

                  return (
                    <motion.div
                      key={opt.id}
                      animate={
                        isDodgingBtn
                          ? { x: dodgePos.x, y: dodgePos.y }
                          : { x: 0, y: 0 }
                      }
                      transition={{ type: "spring", stiffness: 320, damping: 20 }}
                      className="w-full"
                    >
                      <button
                        type="button"
                        onClick={() => handleOptionClick(opt)}
                        disabled={Boolean(selectedOption) && !isSelected}
                        className={cn(
                          "flex min-h-[48px] w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne",
                          isSelected
                            ? "border-champagne bg-champagne/18 text-moonlight shadow-[0_0_20px_rgba(232,206,154,0.18)]"
                            : "border-moonlight/14 bg-midnight/45 text-moonlight/88 hover:border-champagne/45 hover:bg-moonlight/6 disabled:opacity-45"
                        )}
                      >
                        <span
                          className={cn(
                            "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
                            isSelected
                              ? "border-champagne bg-champagne text-midnight"
                              : "border-moonlight/25 text-champagne/85"
                          )}
                        >
                          {isSelected ? <Check className="h-3.5 w-3.5" /> : opt.label}
                        </span>
                        <span className="font-emotional text-[1.16rem] leading-tight">
                          {opt.text}
                        </span>
                      </button>
                    </motion.div>
                  );
                })}
              </div>

              {/* Playful dodge hint */}
              {stage === 1 && dodgeCount > 0 && dodgeCount < 2 && !selectedOption && (
                <p className="mt-3 font-handwriting text-[1.08rem] text-blush/90">
                  Arre arree, soch le ek baar aur... 😂
                </p>
              )}
              {stage === 1 && dodgeCount === 2 && !selectedOption && (
                <p className="mt-3 font-handwriting text-[1.08rem] text-champagne/90">
                  Okay okay, ab tap kar le 🙄
                </p>
              )}

              {/* Reaction & Next */}
              <AnimatePresence>
                {selectedOption && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="mt-6 flex flex-col items-center gap-4 border-t border-moonlight/10 pt-5"
                  >
                    <p className="font-handwriting text-[1.45rem] leading-snug text-champagne">
                      {selectedOption.reaction}
                    </p>
                    <button
                      type="button"
                      onClick={handleNext}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-champagne/65 bg-champagne/16 px-6 py-2.5 text-sm font-medium text-moonlight transition hover:border-champagne hover:bg-champagne/28 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
                    >
                      <span>Next</span>
                      <ArrowRight className="h-4 w-4 text-champagne" />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {/* Challenge 3: Heart game */}
          {stage === 2 && (
            <motion.div
              key="heart-game"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35 }}
            >
              <HeartGame onComplete={handleHeartComplete} />
            </motion.div>
          )}

          {/* Verification Screen */}
          {stage === 3 && (
            <motion.div
              key="verified"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="flex flex-col items-center py-4 text-center"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-champagne/55 bg-champagne/15 text-champagne shadow-[0_0_24px_rgba(232,206,154,0.28)]">
                <Check className="h-6 w-6" />
              </div>

              <div className="min-h-[104px] space-y-2">
                <p className="font-display text-[1.45rem] font-medium text-champagne">
                  {quizData.verification.lines[0]}
                </p>

                <motion.p
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: verifyStep >= 1 ? 1 : 0, y: verifyStep >= 1 ? 0 : 6 }}
                  className="font-emotional text-[1.28rem] text-moonlight/92"
                >
                  {quizData.verification.lines[1]}
                </motion.p>

                <motion.p
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: verifyStep >= 2 ? 1 : 0, y: verifyStep >= 2 ? 0 : 6 }}
                  className="font-handwriting text-[1.28rem] text-lavender"
                >
                  {quizData.verification.lines[2]}
                </motion.p>
              </div>

              {/* Glowing gift box */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{
                  opacity: verifyStep >= 3 ? 1 : 0,
                  scale: verifyStep >= 3 ? 1 : 0.9,
                }}
                transition={{ duration: 0.5 }}
                className="mt-5 flex flex-col items-center gap-5"
              >
                <motion.div
                  animate={
                    openingBox
                      ? { scale: 1.18, opacity: 0 }
                      : { scale: [1, 1.04, 1] }
                  }
                  transition={
                    openingBox
                      ? { duration: 0.5 }
                      : { duration: 2.2, repeat: Infinity, ease: "easeInOut" }
                  }
                  className="flex h-20 w-20 items-center justify-center rounded-2xl border border-champagne/65 bg-champagne/10 shadow-[0_0_38px_rgba(232,206,154,0.28)]"
                >
                  <Gift className="h-9 w-9 text-champagne" strokeWidth={1.5} />
                </motion.div>

                <button
                  type="button"
                  onClick={handleOpenBox}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-champagne/70 bg-champagne/18 px-7 py-2.5 font-handwriting text-[1.38rem] text-moonlight shadow-[0_0_28px_rgba(232,206,154,0.22)] transition hover:border-champagne hover:bg-champagne/30 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
                >
                  {quizData.verification.cta}
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      </div>
    </div>
  );
}
