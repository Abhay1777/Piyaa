"use client";

import React, { useEffect } from "react";
import { BirthdayHero } from "@/components/BirthdayHero";
import { BirthdayCake } from "@/components/BirthdayCake";
import { useProgress } from "@/hooks/useProgress";

export default function HomePage() {
  const { resetSkyMood } = useProgress();

  useEffect(() => {
    resetSkyMood();
  }, [resetSkyMood]);

  return (
    <div className="flex w-full flex-col items-center">
      <BirthdayHero />
      <BirthdayCake />
    </div>
  );
}
