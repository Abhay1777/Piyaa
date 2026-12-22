"use client";

import React from "react";
import { ClipProvider } from "./ClipProvider";
import { ProgressProvider } from "@/hooks/useProgress";
import { StarBackground } from "./StarBackground";
import { Navigation } from "./Navigation";
import { MusicDock } from "./MusicPlayer";
import { DancingCat } from "./DancingCat";
import { Toast } from "./Toast";
import { IntroScreen } from "./IntroScreen";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <ProgressProvider>
      <div className="relative min-h-[100dvh] w-full overflow-x-clip bg-midnight text-moonlight">
        <StarBackground />
        <Navigation />
        <MusicDock />
        <Toast />
        <IntroScreen />

        <main className="relative z-10 min-h-[100dvh] pb-cat-safe">
          <ClipProvider>{children}</ClipProvider>
        </main>

        <DancingCat />
      </div>
    </ProgressProvider>
  );
}
