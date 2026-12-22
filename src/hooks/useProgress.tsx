"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { siteConfig, type NavId } from "@/data/siteConfig";

export interface ProgressState {
  introSeen: boolean;
  candlesBlown: boolean;
  quizCompleted: boolean;
  videoCompleted: boolean;
  messagesCompleted: boolean;
  letterOpened: boolean;
  celebrationSeen: boolean;
}

const DEFAULT_PROGRESS: ProgressState = {
  introSeen: false,
  candlesBlown: false,
  quizCompleted: false,
  videoCompleted: false,
  messagesCompleted: false,
  letterOpened: false,
  celebrationSeen: false,
};

export interface SkyMood {
  brightness: number; // 0..1
  warmth: number; // 0..1
  starVisibility: number; // 0..1
  dimmed: boolean;
  starsApart: boolean;
  constellationMode: boolean;
  celebrationBurst: boolean;
}

const DEFAULT_SKY: SkyMood = {
  brightness: 0.65,
  warmth: 0.32,
  starVisibility: 1,
  dimmed: false,
  starsApart: false,
  constellationMode: false,
  celebrationBurst: false,
};

export interface ToastItem {
  id: number;
  message: string;
  tone: "playful" | "warm" | "egg";
}

interface ProgressContextValue {
  progress: ProgressState;
  hydrated: boolean;
  showIntro: boolean;
  setShowIntro: (show: boolean) => void;
  updateProgress: (patch: Partial<ProgressState>) => void;
  isUnlocked: (id: NavId) => boolean;
  toast: ToastItem | null;
  showToast: (message: string, tone?: ToastItem["tone"]) => void;
  dismissToast: () => void;
  skyMood: SkyMood;
  setSkyMood: (patch: Partial<SkyMood>) => void;
  resetSkyMood: () => void;
  videoPlaying: boolean;
  setVideoPlaying: (playing: boolean) => void;
  catMuted: boolean;
  setCatMuted: (muted: boolean) => void;
  catCelebrating: boolean;
  setCatCelebrating: (celebrating: boolean) => void;
  musicEnabled: boolean;
  setMusicEnabled: (enabled: boolean) => void;
  musicAvailable: boolean;
  setMusicAvailable: (available: boolean) => void;
  triggerMusicFromGesture: () => void;
  musicGestureTick: number;
  relivePending: boolean;
  setRelivePending: (val: boolean) => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState<ProgressState>(DEFAULT_PROGRESS);
  const [hydrated, setHydrated] = useState(false);
  const [showIntro, setShowIntro] = useState(false);
  const [toast, setToast] = useState<ToastItem | null>(null);
  const [skyMood, setSkyMoodState] = useState<SkyMood>(DEFAULT_SKY);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [catMuted, setCatMuted] = useState(false);
  const [catCelebrating, setCatCelebrating] = useState(false);
  const [musicEnabled, setMusicEnabledState] = useState(true);
  const [musicAvailable, setMusicAvailable] = useState(false);
  const [musicGestureTick, setMusicGestureTick] = useState(0);
  const [relivePending, setRelivePending] = useState(false);

  const toastTimerRef = useRef<number | null>(null);

  // Hydrate progress & music preference from localStorage
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(siteConfig.storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ProgressState>;
        const merged: ProgressState = {
          introSeen: Boolean(parsed.introSeen),
          candlesBlown: Boolean(parsed.candlesBlown),
          quizCompleted: Boolean(parsed.quizCompleted),
          videoCompleted: Boolean(parsed.videoCompleted),
          messagesCompleted: Boolean(parsed.messagesCompleted),
          letterOpened: Boolean(parsed.letterOpened),
          celebrationSeen: Boolean(parsed.celebrationSeen),
        };
        setProgress(merged);
        setShowIntro(!merged.introSeen);
      } else {
        setShowIntro(true);
      }

      const pref = window.localStorage.getItem(siteConfig.musicPrefKey);
      if (pref === "off") {
        setMusicEnabledState(false);
      }
    } catch {
      setShowIntro(true);
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist progress changes
  const updateProgress = useCallback((patch: Partial<ProgressState>) => {
    setProgress((prev) => {
      const next = { ...prev, ...patch };
      try {
        window.localStorage.setItem(siteConfig.storageKey, JSON.stringify(next));
      } catch {
        // Ignore storage quota issues
      }
      return next;
    });
  }, []);

  const setMusicEnabled = useCallback((enabled: boolean) => {
    setMusicEnabledState(enabled);
    try {
      window.localStorage.setItem(siteConfig.musicPrefKey, enabled ? "on" : "off");
    } catch {
      // Ignore storage errors
    }
  }, []);

  const triggerMusicFromGesture = useCallback(() => {
    setMusicGestureTick((n) => n + 1);
  }, []);

  const isUnlocked = useCallback(
    (id: NavId) => {
      if (id === "birthday" || id === "surprise") return true;
      if (id === "message") return progress.videoCompleted;
      if (id === "letter") return progress.messagesCompleted;
      return false;
    },
    [progress.messagesCompleted, progress.videoCompleted]
  );

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const showToast = useCallback(
    (message: string, tone: ToastItem["tone"] = "playful") => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      const id = Date.now() + Math.random();
      setToast({ id, message, tone });
      toastTimerRef.current = window.setTimeout(() => {
        setToast((current) => (current?.id === id ? null : current));
        toastTimerRef.current = null;
      }, 3600);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const setSkyMood = useCallback((patch: Partial<SkyMood>) => {
    setSkyMoodState((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetSkyMood = useCallback(() => {
    setSkyMoodState(DEFAULT_SKY);
  }, []);

  const value = useMemo<ProgressContextValue>(
    () => ({
      progress,
      hydrated,
      showIntro,
      setShowIntro,
      updateProgress,
      isUnlocked,
      toast,
      showToast,
      dismissToast,
      skyMood,
      setSkyMood,
      resetSkyMood,
      videoPlaying,
      setVideoPlaying,
      catMuted,
      setCatMuted,
      catCelebrating,
      setCatCelebrating,
      musicEnabled,
      setMusicEnabled,
      musicAvailable,
      setMusicAvailable,
      triggerMusicFromGesture,
      musicGestureTick,
      relivePending,
      setRelivePending,
    }),
    [
      progress,
      hydrated,
      showIntro,
      updateProgress,
      isUnlocked,
      toast,
      showToast,
      dismissToast,
      skyMood,
      setSkyMood,
      resetSkyMood,
      videoPlaying,
      catMuted,
      catCelebrating,
      musicEnabled,
      setMusicEnabled,
      musicAvailable,
      triggerMusicFromGesture,
      musicGestureTick,
      relivePending,
    ]
  );

  return (
    <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
  );
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error("useProgress must be used within ProgressProvider");
  }
  return ctx;
}
