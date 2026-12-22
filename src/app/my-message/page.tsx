"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { MessageCards } from "@/components/MessageCards";
import { siteConfig } from "@/data/siteConfig";
import { useProgress } from "@/hooks/useProgress";

export default function MyMessagePage() {
  const router = useRouter();
  const { hydrated, isUnlocked, showToast } = useProgress();
  const unlocked = isUnlocked("message");

  useEffect(() => {
    if (hydrated && !unlocked) {
      showToast(siteConfig.lockedMessage, "playful");
      router.replace("/surprise");
    }
  }, [hydrated, unlocked, showToast, router]);

  if (!hydrated || !unlocked) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center px-6 text-center">
        <p className="font-handwriting text-[1.35rem] text-champagne/75">
          Checking if you saw the surprise...
        </p>
      </div>
    );
  }

  return <MessageCards />;
}
