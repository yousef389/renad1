"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Bell,
  BellOff,
  ChevronDown,
  ChevronUp,
  Loader2,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  RotateCw,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from "lucide-react";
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
    currentTrack,
    loadState,
    errorMessage,
    isPlaying,
    isBuffering,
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
    retryLoad,
  } = useAudioController();

  const { sfxEnabled, setSfxEnabled } = useExperience();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileExtrasOpen, setMobileExtrasOpen] = useState(false);
  const [draggingPct, setDraggingPct] = useState<number | null>(null);
  const progressTrackRef = useRef<HTMLDivElement | null>(null);

  const computePctFromClientX = useCallback((clientX: number): number => {
    const el = progressTrackRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return 0;
    const raw = ((clientX - rect.left) / rect.width) * 100;
    return Math.min(100, Math.max(0, raw));
  }, []);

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
    if (duration <= 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pct = computePctFromClientX(e.clientX);
    setDraggingPct(pct);
    seek((pct / 100) * duration);
  };

  const handleSeekPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (draggingPct === null) return;
    setDraggingPct(computePctFromClientX(e.clientX));
  };

  const handleSeekPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (draggingPct === null) return;
    const pct = computePctFromClientX(e.clientX);
    if (duration > 0) {
      seek((pct / 100) * duration);
    }
    setDraggingPct(null);
  };

  const handleMainAction = () => {
    if (loadState === "error") {
      void retryLoad();
      return;
    }
    void togglePlay();
  };

  if (collapsed) {
    return (
      <div
        className="fixed bottom-3 left-1/2 z-50 -translate-x-1/2 px-3 w-full max-w-[300px]"
        role="region"
        aria-label="مشغل الأغنية المصغر"
      >
        <div className="relative overflow-hidden border border-[#d8b778]/45 bg-[#081224]/95 shadow-[0_12px_36px_rgba(0,0,0,0.68)]">
          <div className="flex items-center justify-between gap-2 px-3 py-1.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={currentTrack.coverImage}
                alt={currentTrack.title}
                className="h-9 w-9 shrink-0 object-cover border border-[#d8b778]/40"
              />
              <div className="min-w-0 text-right">
                <p className="truncate text-xs font-bold text-[#f4f1ea]">
                  {currentTrack.title}
                </p>
                <p className="truncate text-[11px] text-[#d8b778]/85">
                  {loadState === "error" ? "اضغطي لإعادة المحاولة" : currentTrack.artist}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleMainAction}
                aria-label={
                  loadState === "error"
                    ? "إعادة تحميل الأغنية"
                    : isPlaying
                      ? "إيقاف الأغنية"
                      : "تشغيل الأغنية"
                }
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[#d8b778] text-[#07101f] transition-transform active:scale-95 hover:bg-[#f0d7a2]"
              >
                {loadState === "error" ? (
                  <RefreshCw className="h-4 w-4" />
                ) : isBuffering ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : isPlaying ? (
                  <Pause className="h-4 w-4 fill-current" />
                ) : (
                  <Play className="h-4 w-4 fill-current translate-x-[1px]" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setCollapsed(false)}
                aria-label="توسيع مشغل الأغنية"
                className="flex h-10 w-10 items-center justify-center border border-[#d8b778]/25 text-[#f4f1ea]/80 hover:border-[#d8b778]/60 hover:text-[#f4f1ea]"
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
      className="fixed bottom-0 inset-x-0 z-50 border-t border-[#d8b778]/35 bg-[#071121]/96 pb-safe shadow-[0_-12px_40px_rgba(0,0,0,0.65)]"
      role="region"
      aria-label="مشغل أغنية عالم ريناد"
    >
      <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-[#d8b778]/60 to-transparent" />

      {/* Mobile optional volume & SFX tray */}
      {mobileExtrasOpen && (
        <div className="border-b border-[#d8b778]/20 bg-[#0a162b] px-3 py-2.5 md:hidden">
          <div className="mx-auto flex max-w-md items-center justify-between gap-3" dir="ltr">
            <button
              type="button"
              onClick={() => setSfxEnabled(!sfxEnabled)}
              className={`flex h-10 items-center gap-1.5 border px-3 text-xs font-bold ${
                sfxEnabled
                  ? "border-[#d8b778]/50 text-[#f0d7a2]"
                  : "border-[#f4f1ea]/20 text-[#f4f1ea]/55"
              }`}
            >
              {sfxEnabled ? <Bell className="h-3.5 w-3.5" /> : <BellOff className="h-3.5 w-3.5" />}
              <span>SFX</span>
            </button>

            <div className="flex flex-1 items-center gap-2">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? "إلغاء الكتم" : "كتم الصوت"}
                className="flex h-10 w-10 shrink-0 items-center justify-center text-[#f4f1ea]/80"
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
                className="audio-range flex-1 cursor-pointer accent-[#d8b778]"
              />
            </div>

            <button
              type="button"
              onClick={() => skipBy(-10)}
              aria-label="الرجوع ١٠ ثواني"
              className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#d8b778]/25 text-[#f4f1ea]/80"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => skipBy(10)}
              aria-label="التقديم ١٠ ثواني"
              className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#d8b778]/25 text-[#f4f1ea]/80"
            >
              <RotateCw className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-6xl px-3 pt-2 pb-1 sm:px-5 sm:py-2.5">
        {/* Compact Mobile Row + 3-column Desktop Grid */}
        <div className="grid grid-cols-1 gap-1 md:grid-cols-[minmax(0,1fr)_minmax(0,1.65fr)_minmax(0,1fr)] md:items-center md:gap-4">
          {/* Track identity + Mobile primary controls */}
          <div className="flex items-center justify-between gap-2 min-w-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative h-10 w-10 sm:h-12 sm:w-12 shrink-0 overflow-hidden border border-[#d8b778]/45 bg-[#0d1b31]">
                <img
                  src={currentTrack.coverImage}
                  alt={currentTrack.title}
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
                  <p className="truncate text-xs sm:text-sm font-bold text-[#f4f1ea]">
                    {currentTrack.title}
                  </p>
                  {isDucked && isPlaying && (
                    <span className="hidden sm:inline-block border border-[#d8b778]/40 bg-[#6c182a]/70 px-1.5 py-0.5 text-[10px] text-[#f0d7a2]">
                      صوت هادئ للرسالة
                    </span>
                  )}
                </div>
                <p className="truncate text-[11px] sm:text-xs text-[#d8b778]/85">
                  {errorMessage ?? `${currentTrack.artist} • ${currentTrack.dedication}`}
                </p>
              </div>
            </div>

            {/* Compact Mobile Controls (single tight row -> leaves room for 3D scene!) */}
            <div className="flex items-center gap-1.5 md:hidden shrink-0">
              <button
                type="button"
                onClick={handleMainAction}
                aria-label={
                  loadState === "error"
                    ? "إعادة تحميل الأغنية"
                    : isPlaying
                      ? "إيقاف مؤقت"
                      : "تشغيل الأغنية"
                }
                className="flex h-11 w-11 items-center justify-center rounded-full bg-[#d8b778] text-[#07101f] shadow transition-transform active:scale-95"
              >
                {loadState === "error" ? (
                  <RefreshCw className="h-4 w-4" />
                ) : isBuffering ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : isPlaying ? (
                  <Pause className="h-4 w-4 fill-current" />
                ) : (
                  <Play className="h-4 w-4 fill-current translate-x-[1px]" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setMobileExtrasOpen((v) => !v)}
                aria-label="خيارات الصوت والتقديم"
                className={`flex h-10 w-10 items-center justify-center border ${
                  mobileExtrasOpen
                    ? "border-[#f0d7a2] bg-[#6c182a] text-[#f4f1ea]"
                    : "border-[#d8b778]/25 text-[#f4f1ea]/80"
                }`}
              >
                <SlidersHorizontal className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setCollapsed(true)}
                aria-label="تصغير مشغل الأغنية"
                className="flex h-10 w-10 items-center justify-center border border-[#d8b778]/25 text-[#f4f1ea]/80 active:scale-95"
              >
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Center Transport + Interactive Seek Bar */}
          <div className="flex flex-col gap-1">
            <div
              className="hidden md:flex items-center justify-center gap-4"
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
                onClick={handleMainAction}
                aria-label={
                  loadState === "error"
                    ? "إعادة تحميل الأغنية"
                    : isPlaying
                      ? "إيقاف مؤقت"
                      : "تشغيل الأغنية"
                }
                className="flex h-11 w-11 items-center justify-center rounded-full bg-[#d8b778] text-[#07101f] shadow-[0_0_20px_rgba(216,183,120,0.28)] transition-transform hover:scale-105 hover:bg-[#f0d7a2] active:scale-95"
              >
                {loadState === "error" ? (
                  <RefreshCw className="h-5 w-5" />
                ) : isBuffering ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : isPlaying ? (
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
            <div className="flex items-center gap-2" dir="ltr">
              <span className="w-8 text-right text-[11px] tabular-nums text-[#f4f1ea]/70">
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
                className="group relative flex h-7 sm:h-6 flex-1 cursor-pointer items-center touch-none select-none"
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

              <span className="w-8 text-left text-[11px] tabular-nums text-[#f4f1ea]/70">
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
