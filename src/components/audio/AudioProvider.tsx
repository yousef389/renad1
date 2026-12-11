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
import { RENAD_TRACK } from "@/data/audio";

interface AudioContextValue {
  isAvailable: boolean;
  isPlaying: boolean;
  isMuted: boolean;
  isDucked: boolean;
  volume: number;
  currentTime: number;
  duration: number;
  hasInteracted: boolean;
  play: () => Promise<void>;
  pause: () => void;
  togglePlay: () => Promise<void>;
  toggleMute: () => void;
  setVolume: (vol: number) => void;
  seek: (seconds: number) => void;
  skipBy: (deltaSeconds: number) => void;
  setDucked: (duck: boolean) => void;
  startOnFirstEnter: () => Promise<void>;
}

const AudioControllerContext = createContext<AudioContextValue | null>(null);

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const duckRafRef = useRef<number | null>(null);

  const [isAvailable, setIsAvailable] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isDucked, setIsDuckedState] = useState(false);
  const [volume, setVolumeState] = useState(RENAD_TRACK.defaultVolume);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [hasInteracted, setHasInteracted] = useState(false);

  const volumeRef = useRef(volume);
  const mutedRef = useRef(isMuted);
  const duckedRef = useRef(isDucked);

  volumeRef.current = volume;
  mutedRef.current = isMuted;
  duckedRef.current = isDucked;

  const applySmoothVolume = useCallback((target: number) => {
    const el = audioRef.current;
    if (!el) return;
    if (duckRafRef.current !== null) {
      cancelAnimationFrame(duckRafRef.current);
      duckRafRef.current = null;
    }

    const clamped = Math.max(0, Math.min(1, target));
    const startVol = el.volume;
    const startTime = performance.now();
    const transitionMs = 650;

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / transitionMs);
      const eased = 1 - Math.pow(1 - t, 3);
      el.volume = Math.max(
        0,
        Math.min(1, startVol + (clamped - startVol) * eased)
      );
      if (t < 1) {
        duckRafRef.current = requestAnimationFrame(step);
      } else {
        duckRafRef.current = null;
      }
    };

    duckRafRef.current = requestAnimationFrame(step);
  }, []);

  // Initialize one persistent HTMLAudioElement once for the entire app lifetime.
  useEffect(() => {
    const audio = new Audio();
    audio.src = RENAD_TRACK.src;
    audio.loop = true;
    audio.preload = "metadata";
    audio.volume = RENAD_TRACK.defaultVolume;
    audioRef.current = audio;

    const onLoadedMetadata = () => {
      if (Number.isFinite(audio.duration)) {
        setDuration(audio.duration);
      }
      setIsAvailable(true);
    };

    const onTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onError = () => {
      setIsAvailable(false);
      setIsPlaying(false);
    };

    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("error", onError);

    return () => {
      if (duckRafRef.current !== null) {
        cancelAnimationFrame(duckRafRef.current);
      }
      audio.pause();
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("error", onError);
      audio.src = "";
      audioRef.current = null;
    };
  }, []);

  const getEffectiveTargetVolume = useCallback(
    (vol: number, muted: boolean, ducked: boolean) => {
      if (muted) return 0;
      return ducked ? vol * RENAD_TRACK.letterDuckRatio : vol;
    },
    []
  );

  const play = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || !isAvailable) return;
    setHasInteracted(true);
    audio.muted = mutedRef.current;
    audio.volume = getEffectiveTargetVolume(
      volumeRef.current,
      mutedRef.current,
      duckedRef.current
    );
    try {
      await audio.play();
    } catch {
      // Browser blocked playback or file unavailable — stay silent cleanly
    }
  }, [getEffectiveTargetVolume, isAvailable]);

  const pause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
  }, []);

  const togglePlay = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || !isAvailable) return;
    if (audio.paused) {
      await play();
    } else {
      pause();
    }
  }, [isAvailable, pause, play]);

  const toggleMute = useCallback(() => {
    const audio = audioRef.current;
    setIsMuted((prev) => {
      const next = !prev;
      if (audio) {
        audio.muted = next;
        audio.volume = getEffectiveTargetVolume(
          volumeRef.current,
          next,
          duckedRef.current
        );
      }
      return next;
    });
  }, [getEffectiveTargetVolume]);

  const setVolume = useCallback(
    (vol: number) => {
      const clamped = Math.max(0, Math.min(1, vol));
      setVolumeState(clamped);
      if (clamped > 0 && mutedRef.current) {
        setIsMuted(false);
        if (audioRef.current) audioRef.current.muted = false;
      }
      if (audioRef.current) {
        audioRef.current.volume = getEffectiveTargetVolume(
          clamped,
          false,
          duckedRef.current
        );
      }
    },
    [getEffectiveTargetVolume]
  );

  const seek = useCallback((seconds: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(audio.duration)) return;
    const clamped = Math.max(0, Math.min(audio.duration, seconds));
    audio.currentTime = clamped;
    setCurrentTime(clamped);
  }, []);

  const skipBy = useCallback(
    (deltaSeconds: number) => {
      const audio = audioRef.current;
      if (!audio) return;
      seek(audio.currentTime + deltaSeconds);
    },
    [seek]
  );

  const setDucked = useCallback(
    (duck: boolean) => {
      setIsDuckedState(duck);
      const target = getEffectiveTargetVolume(
        volumeRef.current,
        mutedRef.current,
        duck
      );
      applySmoothVolume(target);
    },
    [applySmoothVolume, getEffectiveTargetVolume]
  );

  const startOnFirstEnter = useCallback(async () => {
    if (!isAvailable) return;
    if (audioRef.current && !audioRef.current.paused) return;
    await play();
  }, [isAvailable, play]);

  const value = useMemo<AudioContextValue>(
    () => ({
      isAvailable,
      isPlaying,
      isMuted,
      isDucked,
      volume,
      currentTime,
      duration,
      hasInteracted,
      play,
      pause,
      togglePlay,
      toggleMute,
      setVolume,
      seek,
      skipBy,
      setDucked,
      startOnFirstEnter,
    }),
    [
      isAvailable,
      isPlaying,
      isMuted,
      isDucked,
      volume,
      currentTime,
      duration,
      hasInteracted,
      play,
      pause,
      togglePlay,
      toggleMute,
      setVolume,
      seek,
      skipBy,
      setDucked,
      startOnFirstEnter,
    ]
  );

  return (
    <AudioControllerContext.Provider value={value}>
      {children}
    </AudioControllerContext.Provider>
  );
}

export function useAudioController(): AudioContextValue {
  const ctx = useContext(AudioControllerContext);
  if (!ctx) {
    throw new Error("useAudioController must be used inside AudioProvider");
  }
  return ctx;
}
