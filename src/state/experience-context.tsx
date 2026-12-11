"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { SceneId } from "@/data/scenes";
import {
  detectLowEndDevice,
  detectPrefersReducedMotion,
  detectWebGLSupport,
} from "@/lib/webgl";

export type GraphicsMode = "high" | "low" | "2d";

interface StoredProgress {
  openedGifts: number[];
  discoveredHotspots: string[];
  secretClues: string[];
  secretRoomUnlocked: boolean;
}

interface ExperienceContextValue {
  isLoaded: boolean;
  finishLoading: () => void;
  currentScene: SceneId;
  goToScene: (scene: SceneId) => void;
  openedGifts: number[];
  openGift: (giftId: number) => void;
  discoveredHotspots: string[];
  discoverHotspot: (id: string) => void;
  secretClues: string[];
  discoverSecretClue: (id: string) => void;
  secretRoomUnlocked: boolean;
  unlockSecretRoom: () => void;
  graphicsMode: GraphicsMode;
  setGraphicsMode: (mode: GraphicsMode) => void;
  webglSupported: boolean;
  reducedMotion: boolean;
  setReducedMotion: (v: boolean) => void;
  tabVisible: boolean;
  sfxEnabled: boolean;
  setSfxEnabled: (v: boolean) => void;
  firstHintVisible: boolean;
  dismissFirstHint: () => void;
  replayExperience: () => void;
}

const STORAGE_KEY = "renad-christmas-dream-progress-v1";

const DEFAULT_PROGRESS: StoredProgress = {
  openedGifts: [],
  discoveredHotspots: [],
  secretClues: [],
  secretRoomUnlocked: false,
};

const ExperienceContext = createContext<ExperienceContextValue | null>(null);

export function ExperienceProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [currentScene, setCurrentScene] = useState<SceneId>("snow-globe");
  const [progress, setProgress] = useState<StoredProgress>(DEFAULT_PROGRESS);
  const [webglSupported, setWebglSupported] = useState(true);
  const [graphicsMode, setGraphicsMode] = useState<GraphicsMode>("high");
  const [reducedMotion, setReducedMotion] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [firstHintVisible, setFirstHintVisible] = useState(true);

  useEffect(() => {
    const hasWebGL = detectWebGLSupport();
    setWebglSupported(hasWebGL);
    if (!hasWebGL) {
      setGraphicsMode("2d");
    } else if (detectLowEndDevice()) {
      setGraphicsMode("low");
    }

    const prefersReduced = detectPrefersReducedMotion();
    setReducedMotion(prefersReduced);

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotionChange = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
    };
    mediaQuery.addEventListener("change", onMotionChange);

    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<StoredProgress>;
        setProgress({
          openedGifts: Array.isArray(parsed.openedGifts)
            ? parsed.openedGifts
            : [],
          discoveredHotspots: Array.isArray(parsed.discoveredHotspots)
            ? parsed.discoveredHotspots
            : [],
          secretClues: Array.isArray(parsed.secretClues)
            ? parsed.secretClues
            : [],
          secretRoomUnlocked: Boolean(parsed.secretRoomUnlocked),
        });
      }
    } catch {
      // Ignore storage read errors in restricted browsers
    }

    const onVisibility = () => {
      setTabVisible(document.visibilityState === "visible");
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      mediaQuery.removeEventListener("change", onMotionChange);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage write errors
    }
  }, [progress]);

  const finishLoading = useCallback(() => setIsLoaded(true), []);

  const goToScene = useCallback((scene: SceneId) => {
    setCurrentScene(scene);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const openGift = useCallback((giftId: number) => {
    setProgress((prev) => {
      const openedGifts = prev.openedGifts.includes(giftId)
        ? prev.openedGifts
        : [...prev.openedGifts, giftId];
      const secretRoomUnlocked =
        prev.secretRoomUnlocked || giftId === 12 || openedGifts.length >= 12;
      return { ...prev, openedGifts, secretRoomUnlocked };
    });
  }, []);

  const discoverHotspot = useCallback((id: string) => {
    setProgress((prev) =>
      prev.discoveredHotspots.includes(id)
        ? prev
        : { ...prev, discoveredHotspots: [...prev.discoveredHotspots, id] }
    );
  }, []);

  const discoverSecretClue = useCallback((id: string) => {
    setProgress((prev) =>
      prev.secretClues.includes(id)
        ? prev
        : { ...prev, secretClues: [...prev.secretClues, id] }
    );
  }, []);

  const unlockSecretRoom = useCallback(() => {
    setProgress((prev) =>
      prev.secretRoomUnlocked ? prev : { ...prev, secretRoomUnlocked: true }
    );
  }, []);

  const dismissFirstHint = useCallback(() => setFirstHintVisible(false), []);

  const replayExperience = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    setCurrentScene("snow-globe");
  }, []);

  const value = useMemo<ExperienceContextValue>(
    () => ({
      isLoaded,
      finishLoading,
      currentScene,
      goToScene,
      openedGifts: progress.openedGifts,
      openGift,
      discoveredHotspots: progress.discoveredHotspots,
      discoverHotspot,
      secretClues: progress.secretClues,
      discoverSecretClue,
      secretRoomUnlocked: progress.secretRoomUnlocked,
      unlockSecretRoom,
      graphicsMode,
      setGraphicsMode,
      webglSupported,
      reducedMotion,
      setReducedMotion,
      tabVisible,
      sfxEnabled,
      setSfxEnabled,
      firstHintVisible,
      dismissFirstHint,
      replayExperience,
    }),
    [
      isLoaded,
      finishLoading,
      currentScene,
      goToScene,
      progress,
      openGift,
      discoverHotspot,
      discoverSecretClue,
      unlockSecretRoom,
      graphicsMode,
      webglSupported,
      reducedMotion,
      tabVisible,
      sfxEnabled,
      firstHintVisible,
      dismissFirstHint,
      replayExperience,
    ]
  );

  return (
    <ExperienceContext.Provider value={value}>
      {children}
    </ExperienceContext.Provider>
  );
}

export function useExperience(): ExperienceContextValue {
  const ctx = useContext(ExperienceContext);
  if (!ctx) {
    throw new Error("useExperience must be used inside ExperienceProvider");
  }
  return ctx;
}
