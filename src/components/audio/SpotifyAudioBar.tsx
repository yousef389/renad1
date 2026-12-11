"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Bell,
  BellOff,
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
} from "lucide-react";
import { RENAD_TRACK } from "@/data/audio";
import { useAudioController } from "./AudioProvider";
import { useExperience } from "@/state/experience-context";

function formatClock(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function SpotifyAudioBar() {
  const {
    isAvailable,
    isPlaying,
    isMuted,
    isDucked,
    volume,
    currentTime,
    duration,
    togglePlay,
    toggleMute,
    setVolume,
    seek,
    skipBy,
  } = useAudioController();

  const { sfxEnabled, setSfxEnabled, currentScene } = useExperience();
  const [collapsed, setCollapsed] = useState(false);
  const [draggingPct, setDraggingPct] = useState<number | null>(null);
  const progressTrackRef = useRef<HTMLDivElement | null>(null);

  const computePctFromClientX = useCallback((clientX: number): number => {
    const el = progressTrackRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return 0;
    // LTR seek progression even inside RTL Arabic page (matches Spotify convention)
    const raw = ((clientX - rect.left) / rect.width) * 100;
    return Math.min(100, Math.max(0, raw));
  }, []);

  // Gracefully hide if the user's audio file is missing or cannot load
  if (!isAvailable) {
    return null;
  }

  const progressPct =
    draggingPct !== null
      ? draggingPct
      : duration > 0
        ? Math.min(100, Math.max(0, (currentTime / duration) * 100))
        : 0;

  const displayedSeconds =
    draggingPct !== null && duration > 0
      ? (draggingPct / 100) * duration
      : currentTime;

  const handleSeekPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const pct = computePctFromClientX(e.clientX);
    setDraggingPct(pct);
    if (duration > 0) {
      seek((pct / 100) * duration);
    }
  };

  const handleSeekPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (draggingPct === null) return;
    const pct = computePctFromClientX(e.clientX);
    setDraggingPct(pct);
  };

  const handleSeekPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (draggingPct === null) return;
    const pct = computePctFromClientX(e.clientX);
    if (duration > 0) {
      seek((pct / 100) * duration);
    }
    setDraggingPct(null);
  };

  return (
    <AudioBarInner
      collapsed={collapsed}
      setCollapsed={setCollapsed}
      isPlaying={isPlaying}
      isMuted={isMuted}
      isDucked={isDucked}
      currentScene={currentScene}
      volume={volume}
      duration={duration}
      progressPct={progressPct}
      displayedSeconds={displayedSeconds}
      sfxEnabled={sfxEnabled}
      setSfxEnabled={setSfxEnabled}
      togglePlay={togglePlay}
      toggleMute={toggleMute}
      setVolume={setVolume}
      skipBy={skipBy}
      seek={seek}
      progressTrackRef={progressTrackRef}
      handleSeekPointerDown={handleSeekPointerDown}
      handleSeekPointerMove={handleSeekPointerMove}
      handleSeekPointerUp={handleSeekPointerUp}
    />
  );
}

interface InnerProps {
  collapsed: boolean;
  setCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  isPlaying: boolean;
  isMuted: boolean;
  isDucked: boolean;
  currentScene: string;
  volume: number;
  duration: number;
  progressPct: number;
  displayedSeconds: number;
  sfxEnabled: boolean;
  setSfxEnabled: (v: boolean) => void;
  togglePlay: () => Promise<void>;
  toggleMute: () => void;
  setVolume: (v: number) => void;
  skipBy: (d: number) => void;
  seek: (s: number) => void;
  progressTrackRef: React.RefObject<HTMLDivElement | null>;
  handleSeekPointerDown: (e: React.PointerEvent<HTMLDivElement>) => void;
  handleSeekPointerMove: (e: React.PointerEvent<HTMLDivElement>) => void;
  handleSeekPointerUp: (e: React.PointerEvent<HTMLDivElement>) => void;
}

function AudioBarInner({
  collapsed,
  setCollapsed,
  isPlaying,
  isMuted,
  isDucked,
  volume,
  duration,
  progressPct,
  displayedSeconds,
  sfxEnabled,
  setSfxEnabled,
  togglePlay,
  toggleMute,
  setVolume,
  skipBy,
  seek,
  progressTrackRef,
  handleSeekPointerDown,
  handleSeekPointerMove,
  handleSeekPointerUp,
}: InnerProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.code === "KeyM" && e.altKey) {
        e.preventDefault();
        toggleMute();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggleMute]);

  if (collapsed) {
    return (
      <div
        className="fixed bottom-3 left-1/2 z-50 -translate-x-1/2 px-3 w-full max-w-xs"
        role="region"
        aria-label="مشغل الأغنية المصغر"
      >
        <div className="relative overflow-hidden border border-[#d8b778]/40 bg-[#081224]/95 shadow-[0_12px_36px_rgba(0,0,0,0.65)]">
          <div className="flex items-center justify-between gap-2.5 px-3 py-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={RENAD_TRACK.coverImage}
                alt={RENAD_TRACK.title}
                className="h-9 w-9 shrink-0 object-cover border border-[#d8b778]/40"
              />
              <div className="min-w-0 text-right">
                <p className="truncate text-xs font-bold text-[#f4f1ea]">
                  {RENAD_TRACK.title}
                </p>
                <p className="truncate text-[11px] text-[#d8b778]/85">
                  {RENAD_TRACK.artist}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => void togglePlay()}
                aria-label={isPlaying ? "إيقاف الأغنية" : "تشغيل الأغنية"}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#d8b778] text-[#07101f] transition-transform active:scale-95 hover:bg-[#f0d7a2]"
              >
                {isPlaying ? (
                  <Pause className="h-4 w-4 fill-current" />
                ) : (
                  <Play className="h-4 w-4 fill-current translate-x-[1px]" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setCollapsed(false)}
                aria-label="توسيع مشغل الأغنية"
                className="flex h-9 w-9 items-center justify-center border border-[#d8b778]/25 text-[#f4f1ea]/80 hover:border-[#d8b778]/60 hover:text-[#f4f1ea]"
              >
                <ChevronUp className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="h-[2px] w-full bg-[#1a2f4f]" dir="ltr">
            <div
              className="h-full bg-[#d8b778] transition-[width] duration-150"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <aside
      className="fixed bottom-0 inset-x-0 z-50 border-t border-[#d8b778]/35 bg-[#071121]/95 shadow-[0_-12px_40px_rgba(0,0,0,0.6)]"
      role="region"
      aria-label="مشغل أغنية عالم ريناد"
    >
      {/* Top hairline gold accent */}
      <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-[#d8b778]/60 to-transparent" />

      <div className="mx-auto max-w-6xl px-3 py-2.5 sm:px-5 sm:py-3">
        <div className="grid grid-cols-1 gap-2 md:grid-cols-[minmax(0,1fr)_minmax(0,1.65fr)_minmax(0,1fr)] md:items-center md:gap-4">
          {/* Track info (Spotify left/right identity slot) */}
          <div className="flex items-center justify-between gap-3 min-w-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative h-11 w-11 sm:h-12 sm:w-12 shrink-0 overflow-hidden border border-[#d8b778]/45 bg-[#0d1b31]">
                <img
                  src={RENAD_TRACK.coverImage}
                  alt={RENAD_TRACK.title}
                  className="h-full w-full object-cover"
                />
                {isPlaying && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-1 right-1 flex items-end gap-[2px] bg-[#07101f]/80 px-1 py-0.5"
                  >
                    <span className="eq-bar h-2 w-[2px] bg-[#d8b778]" />
                    <span className="eq-bar-delay h-3 w-[2px] bg-[#f0d7a2]" />
                    <span className="eq-bar-slow h-1.5 w-[2px] bg-[#d8b778]" />
                  </span>
                )}
              </div>
              <div className="min-w-0 text-right">
                <div className="flex items-center gap-2">
                  <p className="truncate text-sm font-bold text-[#f4f1ea]">
                    {RENAD_TRACK.title}
                  </p>
                  {isDucked && isPlaying && (
                    <span className="hidden sm:inline-block border border-[#d8b778]/40 bg-[#6c182a]/70 px-1.5 py-0.5 text-[10px] text-[#f0d7a2]">
                      صوت هادئ للرسالة
                    </span>
                  )}
                </div>
                <p className="truncate text-xs text-[#d8b778]/85">
                  {RENAD_TRACK.artist} • {RENAD_TRACK.dedication}
                </p>
              </div>
            </div>

            {/* Mobile quick collapse & mute */}
            <div className="flex items-center gap-1.5 md:hidden shrink-0">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? "إلغاء الكتم" : "كتم الأغنية"}
                className="flex h-9 w-9 items-center justify-center border border-[#d8b778]/25 text-[#f4f1ea]/80 active:scale-95"
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="h-4 w-4 text-[#d8b778]" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setCollapsed(true)}
                aria-label="تصغير مشغل الأغنية"
                className="flex h-9 w-9 items-center justify-center border border-[#d8b778]/25 text-[#f4f1ea]/80 active:scale-95"
              >
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Center Spotify Transport + Interactive Seek Bar */}
          <div className="flex flex-col gap-1.5">
            <div
              className="flex items-center justify-center gap-3 sm:gap-4"
              dir="ltr"
            >
              <button
                type="button"
                onClick={() => skipBy(-10)}
                aria-label="الرجوع ١٠ ثواني"
                className="flex h-9 w-9 items-center justify-center text-[#f4f1ea]/70 transition-colors hover:text-[#f0d7a2] active:scale-95"
              >
                <RotateCcw className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => void togglePlay()}
                aria-label={isPlaying ? "إيقاف مؤقت" : "تشغيل الأغنية"}
                className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-[#d8b778] text-[#07101f] shadow-[0_0_20px_rgba(216,183,120,0.28)] transition-transform hover:scale-105 hover:bg-[#f0d7a2] active:scale-95"
              >
                {isPlaying ? (
                  <Pause className="h-5 w-5 fill-current" />
                ) : (
                  <Play className="h-5 w-5 fill-current translate-x-[1px]" />
                )}
              </button>

              <button
                type="button"
                onClick={() => skipBy(10)}
                aria-label="التقديم ١٠ ثواني"
                className="flex h-9 w-9 items-center justify-center text-[#f4f1ea]/70 transition-colors hover:text-[#f0d7a2] active:scale-95"
              >
                <RotateCw className="h-4 w-4" />
              </button>
            </div>

            {/* Interactive Spotify-style progress scrubber */}
            <div className="flex items-center gap-2.5" dir="ltr">
              <span className="w-9 text-right text-[11px] tabular-nums text-[#f4f1ea]/70">
                {formatClock(displayedSeconds)}
              </span>

              <div
                ref={progressTrackRef}
                role="slider"
                tabIndex={0}
                aria-label="موضع تشغيل الأغنية"
                aria-valuemin={0}
                aria-valuemax={Math.round(duration || 100)}
                aria-valuenow={Math.round(displayedSeconds)}
                onPointerDown={handleSeekPointerDown}
                onPointerMove={handleSeekPointerMove}
                onPointerUp={handleSeekPointerUp}
                onKeyDown={(e) => {
                  if (e.key === "ArrowRight") seek(displayedSeconds + 5);
                  if (e.key === "ArrowLeft") seek(displayedSeconds - 5);
                }}
                className="group relative flex h-5 flex-1 cursor-pointer items-center touch-none select-none"
              >
                <div className="h-1.5 w-full overflow-hidden bg-[#1a2e4d]">
                  <div
                    className="h-full bg-gradient-to-r from-[#8f2339] via-[#d8b778] to-[#f0d7a2]"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#07101f] bg-[#f4f1ea] shadow transition-transform group-hover:scale-125"
                  style={{ left: `${progressPct}%` }}
                />
              </div>

              <span className="w-9 text-left text-[11px] tabular-nums text-[#f4f1ea]/70">
                {formatClock(duration)}
              </span>
            </div>
          </div>

          {/* Desktop Volume, UI SFX, and Collapse Controls */}
          <div className="hidden md:flex items-center justify-end gap-2.5" dir="ltr">
            <button
              type="button"
              onClick={() => setSfxEnabled(!sfxEnabled)}
              title={
                sfxEnabled ? "إيقاف المؤثرات الصوتية" : "تشغيل المؤثرات الصوتية"
              }
              aria-label={
                sfxEnabled ? "إيقاف المؤثرات الصوتية" : "تشغيل المؤثرات الصوتية"
              }
              className={`flex h-9 items-center gap-1.5 border px-2.5 text-xs transition-colors ${
                sfxEnabled
                  ? "border-[#d8b778]/35 text-[#f0d7a2]"
                  : "border-[#f4f1ea]/15 text-[#f4f1ea]/45"
              }`}
            >
              {sfxEnabled ? (
                <Bell className="h-3.5 w-3.5" />
              ) : (
                <BellOff className="h-3.5 w-3.5" />
              )}
              <span>SFX</span>
            </button>

            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? "إلغاء الكتم" : "كتم الصوت"}
              className="flex h-9 w-9 items-center justify-center text-[#f4f1ea]/80 hover:text-[#f0d7a2]"
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="h-4 w-4 text-[#d8b778]" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </button>

            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={isMuted ? 0 : volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              aria-label="مستوى صوت الأغنية"
              className="audio-range w-24 cursor-pointer accent-[#d8b778]"
            />

            <button
              type="button"
              onClick={() => setCollapsed(true)}
              title="تصغير الشريط"
              aria-label="تصغير مشغل الأغنية"
              className="flex h-9 w-9 items-center justify-center border border-[#d8b778]/25 text-[#f4f1ea]/75 hover:border-[#d8b778]/60 hover:text-[#f4f1ea]"
            >
              <ChevronDown className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
