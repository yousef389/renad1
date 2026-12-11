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
import { AUDIO_PLAYLIST, type TrackConfig } from "@/data/audio";

export type AudioLoadState = "idle" | "loading" | "ready" | "error";

interface AudioContextValue {
  currentTrack: TrackConfig;
  trackIndex: number;
  playlistLength: number;
  loadState: AudioLoadState;
  errorMessage: string | null;
  isAvailable: boolean;
  isPlaying: boolean;
  isBuffering: boolean;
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
  nextTrack: () => Promise<void>;
  prevTrack: () => Promise<void>;
  retryLoad: () => Promise<void>;
  setDucked: (duck: boolean) => void;
  startOnFirstEnter: () => Promise<void>;
  pauseForExternalClip: () => void;
  resumeAfterExternalClip: () => void;
}

const AudioControllerContext = createContext<AudioContextValue | null>(null);

function safeSetVolume(el: HTMLAudioElement, target: number): void {
  try {
    el.volume = Math.max(0, Math.min(1, target));
  } catch {
    // iOS Safari treats HTMLAudioElement.volume as read-only; ignore gracefully
  }
}

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const duckRafRef = useRef<number | null>(null);
  const wasPlayingBeforeClipRef = useRef(false);

  const [trackIndex, setTrackIndex] = useState(0);
  const [loadState, setLoadState] = useState<AudioLoadState>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isDucked, setIsDuckedState] = useState(false);
  const [volume, setVolumeState] = useState(AUDIO_PLAYLIST[0].defaultVolume);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [hasInteracted, setHasInteracted] = useState(false);

  const currentTrack = AUDIO_PLAYLIST[trackIndex] ?? AUDIO_PLAYLIST[0];

  const volumeRef = useRef(volume);
  const mutedRef = useRef(isMuted);
  const duckedRef = useRef(isDucked);
  const trackRef = useRef(currentTrack);

  volumeRef.current = volume;
  mutedRef.current = isMuted;
  duckedRef.current = isDucked;
  trackRef.current = currentTrack;

  const getEffectiveTargetVolume = useCallback(
    (vol: number, muted: boolean, ducked: boolean) => {
      if (muted) return 0;
      return ducked ? vol * trackRef.current.letterDuckRatio : vol;
    },
    []
  );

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
    const transitionMs = 600;

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / transitionMs);
      const eased = 1 - Math.pow(1 - t, 3);
      safeSetVolume(el, startVol + (clamped - startVol) * eased);
      if (t < 1) {
        duckRafRef.current = requestAnimationFrame(step);
      } else {
        duckRafRef.current = null;
      }
    };

    duckRafRef.current = requestAnimationFrame(step);
  }, []);

  // Single persistent HTMLAudioElement across all 7 scenes.
  useEffect(() => {
    const audio = new Audio();
    audio.setAttribute("playsinline", "true");
    audio.setAttribute("webkit-playsinline", "true");
    audio.loop = AUDIO_PLAYLIST.length === 1;
    audio.preload = "metadata";
    audio.src = AUDIO_PLAYLIST[0].src;
    safeSetVolume(audio, AUDIO_PLAYLIST[0].defaultVolume);
    audioRef.current = audio;

    const syncDuration = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
      }
    };

    const onLoadStart = () => {
      setLoadState((prev) => (prev === "ready" ? "ready" : "loading"));
      setErrorMessage(null);
    };

    const onLoadedMetadata = () => {
      syncDuration();
      setLoadState("ready");
      setErrorMessage(null);
    };

    const onCanPlay = () => {
      syncDuration();
      setLoadState("ready");
      setIsBuffering(false);
      setErrorMessage(null);
    };

    const onWaiting = () => setIsBuffering(true);

    const onPlaying = () => {
      syncDuration();
      setLoadState("ready");
      setIsBuffering(false);
      setIsPlaying(true);
      setErrorMessage(null);
    };

    const onPlay = () => setIsPlaying(true);

    const onPause = () => {
      setIsPlaying(false);
      setIsBuffering(false);
    };

    const onTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
      if (duration === 0) syncDuration();
    };

    const onEnded = () => {
      if (AUDIO_PLAYLIST.length > 1) {
        setTrackIndex((idx) => (idx + 1) % AUDIO_PLAYLIST.length);
      }
    };

    const onError = () => {
      setIsPlaying(false);
      setIsBuffering(false);
      setLoadState("error");
      setErrorMessage("تعذر تحميل ملف الأغنية، اضغطي لإعادة المحاولة");
    };

    audio.addEventListener("loadstart", onLoadStart);
    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("durationchange", syncDuration);
    audio.addEventListener("canplay", onCanPlay);
    audio.addEventListener("waiting", onWaiting);
    audio.addEventListener("playing", onPlaying);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("error", onError);

    return () => {
      if (duckRafRef.current !== null) {
        cancelAnimationFrame(duckRafRef.current);
      }
      audio.pause();
      audio.removeEventListener("loadstart", onLoadStart);
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("durationchange", syncDuration);
      audio.removeEventListener("canplay", onCanPlay);
      audio.removeEventListener("waiting", onWaiting);
      audio.removeEventListener("playing", onPlaying);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("error", onError);
      audio.removeAttribute("src");
      audio.load();
      audioRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const play = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;

    setHasInteracted(true);
    setErrorMessage(null);
    audio.preload = "auto";
    audio.muted = mutedRef.current;
    safeSetVolume(
      audio,
      getEffectiveTargetVolume(
        volumeRef.current,
        mutedRef.current,
        duckedRef.current
      )
    );

    if (audio.error || audio.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
      audio.src = trackRef.current.src;
      audio.load();
    } else if (audio.readyState === 0) {
      audio.load();
    }

    try {
      setIsBuffering(true);
      await audio.play();
      setIsBuffering(false);
    } catch (err) {
      setIsBuffering(false);
      const name = err instanceof Error ? err.name : "";
      if (name === "NotAllowedError") {
        // Browser policy blocked play outside gesture; keep ready for direct tap
        setErrorMessage("اضغطي على زر التشغيل لبدء الأغنية");
        return;
      }
      if (name === "AbortError") {
        return;
      }
      setLoadState("error");
      setErrorMessage("تعذر تشغيل الأغنية حالياً، جربي مرة أخرى");
    }
  }, [getEffectiveTargetVolume]);

  const pause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
  }, []);

  const togglePlay = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      await play();
    } else {
      pause();
    }
  }, [pause, play]);

  const switchTrack = useCallback(
    async (nextIdx: number, autoPlayIfActive = true) => {
      const audio = audioRef.current;
      const clampedIdx =
        ((nextIdx % AUDIO_PLAYLIST.length) + AUDIO_PLAYLIST.length) %
        AUDIO_PLAYLIST.length;
      const targetTrack = AUDIO_PLAYLIST[clampedIdx];
      setTrackIndex(clampedIdx);

      if (!audio) return;
      const wasActive = !audio.paused || autoPlayIfActive;
      audio.pause();
      setCurrentTime(0);
      setDuration(0);

      if (AUDIO_PLAYLIST.length === 1) {
        audio.currentTime = 0;
      } else {
        audio.src = targetTrack.src;
        audio.load();
      }

      if (wasActive) {
        await play();
      }
    },
    [play]
  );

  const nextTrack = useCallback(async () => {
    if (AUDIO_PLAYLIST.length <= 1) {
      const audio = audioRef.current;
      if (audio) {
        audio.currentTime = 0;
        setCurrentTime(0);
        if (audio.paused) await play();
      }
      return;
    }
    await switchTrack(trackIndex + 1);
  }, [play, switchTrack, trackIndex]);

  const prevTrack = useCallback(async () => {
    const audio = audioRef.current;
    if (AUDIO_PLAYLIST.length <= 1 || (audio && audio.currentTime > 3)) {
      if (audio) {
        audio.currentTime = 0;
        setCurrentTime(0);
        if (audio.paused) await play();
      }
      return;
    }
    await switchTrack(trackIndex - 1);
  }, [play, switchTrack, trackIndex]);

  const retryLoad = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;
    setLoadState("loading");
    setErrorMessage(null);
    audio.src = trackRef.current.src;
    audio.load();
    await play();
  }, [play]);

  const toggleMute = useCallback(() => {
    const audio = audioRef.current;
    setIsMuted((prev) => {
      const next = !prev;
      if (audio) {
        audio.muted = next;
        safeSetVolume(
          audio,
          getEffectiveTargetVolume(volumeRef.current, next, duckedRef.current)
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
        safeSetVolume(
          audioRef.current,
          getEffectiveTargetVolume(clamped, false, duckedRef.current)
        );
      }
    },
    [getEffectiveTargetVolume]
  );

  const seek = useCallback((seconds: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(audio.duration) || audio.duration <= 0) {
      return;
    }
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
    const audio = audioRef.current;
    if (!audio) return;
    if (!audio.paused) return;
    await play();
  }, [play]);

  const pauseForExternalClip = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!audio.paused) {
      wasPlayingBeforeClipRef.current = true;
      audio.pause();
    }
  }, []);

  const resumeAfterExternalClip = useCallback(() => {
    if (wasPlayingBeforeClipRef.current) {
      wasPlayingBeforeClipRef.current = false;
      void play();
    }
  }, [play]);

  const isAvailable = loadState !== "error";

  const value = useMemo<AudioContextValue>(
    () => ({
      currentTrack,
      trackIndex,
      playlistLength: AUDIO_PLAYLIST.length,
      loadState,
      errorMessage,
      isAvailable,
      isPlaying,
      isBuffering,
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
      nextTrack,
      prevTrack,
      retryLoad,
      setDucked,
      startOnFirstEnter,
      pauseForExternalClip,
      resumeAfterExternalClip,
    }),
    [
      currentTrack,
      trackIndex,
      loadState,
      errorMessage,
      isAvailable,
      isPlaying,
      isBuffering,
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
      nextTrack,
      prevTrack,
      retryLoad,
      setDucked,
      startOnFirstEnter,
      pauseForExternalClip,
      resumeAfterExternalClip,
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
