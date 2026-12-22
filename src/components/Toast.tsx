"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useProgress } from "@/hooks/useProgress";

export function Toast() {
  const { toast, dismissToast } = useProgress();

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed inset-x-0 top-[4.65rem] z-[80] flex justify-center px-4 sm:top-[4.4rem]"
    >
      <AnimatePresence mode="wait">
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            role="status"
            className="pointer-events-auto flex max-w-[340px] items-start gap-2.5 rounded-2xl border border-champagne/35 bg-[#11182d]/92 px-4 py-3 text-left shadow-[0_14px_40px_rgba(4,7,18,0.65)] backdrop-blur-md"
          >
            <p className="flex-1 whitespace-pre-line font-handwriting text-[1.15rem] leading-snug text-moonlight">
              {toast.message}
            </p>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Close message"
              className="mt-0.5 rounded-full p-0.5 text-moonlight/55 transition hover:text-moonlight focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-champagne"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
