"use client";

import { asset } from "@/lib/asset";
import React, { Suspense, useState } from "react";
import { Film, Mail, RotateCcw, Sparkles } from "lucide-react";
import { useExperience } from "@/state/experience-context";
import { CinematicVideo } from "@/components/ui/CinematicVideo";
import { SceneErrorBoundary } from "@/components/ui/SceneErrorBoundary";
import { playUiSfx } from "@/lib/sfx";

const LazyNorthernLightsCanvas = React.lazy(() =>
  import("@/components/three/NorthernLightsCanvas").then((m) => ({
    default: m.NorthernLightsCanvas,
  }))
);

export function NorthernLightsScene() {
  const {
    goToScene,
    replayExperience,
    graphicsMode,
    reducedMotion,
    tabVisible,
    sfxEnabled,
  } = useExperience();

  const [celebrationClip, setCelebrationClip] = useState<"finale" | "aurora">(
    "finale"
  );

  return (
    <section
      className="relative flex min-h-screen w-full flex-col items-center justify-between overflow-hidden bg-[#06101e] pt-16 pb-32"
      aria-label="المشهد السابع — الشفق القطبي"
    >
      {/* Frozen Lake & Northern Lights Cinematic Video Backdrop */}
      <div className="absolute inset-0 z-0">
        <CinematicVideo
          src={
            celebrationClip === "finale"
              ? asset("/videos/finale.mp4")
              : asset("/videos/aurora-loop.mp4")
          }
          poster={asset("/images/northern-lights.webp")}
          alt="البحيرة المتجمدة والشفق القطبي"
          loop={celebrationClip === "aurora"}
          autoPlay
          onEnded={() => setCelebrationClip("aurora")}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#06101e]/70 via-[#06101e]/25 to-[#06101e]/85" />
      </div>

      {/* Restrained 3D Snow + Golden Horizon Celebration Motes */}
      {graphicsMode !== "2d" && !reducedMotion && (
        <div className="pointer-events-none absolute inset-0 z-10">
          <SceneErrorBoundary fallback={null}>
            <Suspense fallback={null}>
              <LazyNorthernLightsCanvas
                lowQuality={graphicsMode === "low"}
                reducedMotion={reducedMotion}
                tabVisible={tabVisible}
              />
            </Suspense>
          </SceneErrorBoundary>
        </div>
      )}

      {/* Upper-Center Reserved Sky Typography */}
      <div className="relative z-20 mx-auto mt-10 sm:mt-14 max-w-3xl px-5 text-center">
        <p className="font-display text-xs sm:text-sm tracking-[0.34em] text-[#8ac6e3] uppercase">
          12.12.2026
        </p>
        <h1 className="mt-4 font-display text-3xl sm:text-5xl md:text-6xl font-semibold tracking-[0.14em] text-[#f4f1ea] drop-shadow-[0_6px_24px_rgba(0,0,0,0.65)]">
          MERRY CHRISTMAS, RENAD
        </h1>
        <div className="mx-auto mt-5 h-[1px] w-24 bg-gradient-to-r from-transparent via-[#d8b778] to-transparent" />
        <p className="mt-5 text-2xl sm:text-3xl font-bold text-[#f0d7a2] drop-shadow-[0_4px_18px_rgba(0,0,0,0.75)]">
          كل سنة وانتي طيبة ❤️
        </p>
      </div>

      {/* Quiet Bottom Controls */}
      <div className="relative z-20 mx-auto mb-3 flex flex-wrap items-center justify-center gap-3 px-4">
        <button
          type="button"
          onClick={() => {
            playUiSfx("chime", sfxEnabled);
            replayExperience();
          }}
          className="inline-flex min-h-[48px] items-center gap-2 border border-[#f0d7a2] bg-[#6c182a] px-6 py-3 text-sm font-bold text-[#f4f1ea] shadow-xl hover:bg-[#821e33]"
        >
          <RotateCcw className="h-4 w-4" />
          <span>إعادة الرحلة من البداية</span>
        </button>

        <button
          type="button"
          onClick={() => {
            playUiSfx("tap", sfxEnabled);
            goToScene("letter");
          }}
          className="inline-flex min-h-[48px] items-center gap-2 border border-[#d8b778]/55 bg-[#081224]/88 px-5 py-3 text-xs sm:text-sm font-bold text-[#f0d7a2] hover:border-[#f0d7a2]"
        >
          <Mail className="h-4 w-4" />
          <span>اقرأي الرسالة تاني</span>
        </button>

        <button
          type="button"
          onClick={() => {
            playUiSfx("star", sfxEnabled);
            setCelebrationClip((c) => (c === "finale" ? "aurora" : "finale"));
          }}
          className="inline-flex min-h-[48px] items-center gap-2 border border-[#d8b778]/40 bg-[#081224]/85 px-4 py-3 text-xs font-bold text-[#8ac6e3] hover:border-[#8ac6e3]"
        >
          {celebrationClip === "finale" ? (
            <>
              <Sparkles className="h-4 w-4" />
              <span>مشهد الشفق الهادئ</span>
            </>
          ) : (
            <>
              <Film className="h-4 w-4" />
              <span>إعادة لحظة الاحتفال</span>
            </>
          )}
        </button>
      </div>
    </section>
  );
}
