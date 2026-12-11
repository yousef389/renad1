"use client";

import { asset } from "@/lib/asset";
import React, { Suspense, useEffect, useRef, useState } from "react";
import { ArrowLeft, FastForward, Sparkles } from "lucide-react";
import { useExperience } from "@/state/experience-context";
import { useAudioController } from "@/components/audio/AudioProvider";
import { SceneErrorBoundary } from "@/components/ui/SceneErrorBoundary";
import { CinematicVideo } from "@/components/ui/CinematicVideo";
import { playUiSfx } from "@/lib/sfx";

const LazySnowGlobeCanvas = React.lazy(() =>
  import("@/components/three/SnowGlobeCanvas").then((m) => ({
    default: m.SnowGlobeCanvas,
  }))
);

export function SnowGlobeScene() {
  const {
    goToScene,
    graphicsMode,
    reducedMotion,
    tabVisible,
    sfxEnabled,
    firstHintVisible,
    dismissFirstHint,
  } = useExperience();
  const { startOnFirstEnter } = useAudioController();

  const [entering, setEntering] = useState(false);
  const [showPortalVideo, setShowPortalVideo] = useState(false);
  const transitionTimerRef = useRef<number | null>(null);
  const portalTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
      if (portalTimerRef.current !== null) {
        window.clearTimeout(portalTimerRef.current);
      }
    };
  }, []);

  const handleEnterWorld = () => {
    if (entering) return;
    dismissFirstHint();
    playUiSfx("chime", sfxEnabled);
    void startOnFirstEnter();

    if (reducedMotion) {
      goToScene("village");
      return;
    }

    setEntering(true);
    portalTimerRef.current = window.setTimeout(() => {
      setShowPortalVideo(true);
    }, 650);

    transitionTimerRef.current = window.setTimeout(() => {
      goToScene("village");
    }, 3800);
  };

  const handleSkip = () => {
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
    }
    if (portalTimerRef.current !== null) {
      window.clearTimeout(portalTimerRef.current);
    }
    dismissFirstHint();
    playUiSfx("tap", sfxEnabled);
    void startOnFirstEnter();
    goToScene("village");
  };

  const fallback2D = (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#060f1e] px-4 py-16">
      <img
        src={asset("/images/snow-globe.webp")}
        alt="كرة الثلج السحرية لعالم ريناد"
        className={`max-h-[64dvh] w-auto object-contain object-center transition-transform duration-[1800ms] ${
          entering ? "scale-125 opacity-60" : "scale-100"
        }`}
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#060f1e]/80 via-transparent to-[#060f1e]/90" />
    </div>
  );

  return (
    <section
      className="relative flex min-h-dvh w-full flex-col justify-between overflow-hidden bg-[#060f1e] pt-16 pb-28 sm:pb-32"
      aria-label="المشهد الأول — كرة الثلج"
    >
      {/* Interactive 3D Snow Globe or 2D Artwork Stage */}
      <div className="absolute inset-0 z-0">
        {graphicsMode === "2d" ? (
          fallback2D
        ) : (
          <SceneErrorBoundary fallback={fallback2D}>
            <Suspense fallback={fallback2D}>
              <LazySnowGlobeCanvas
                entering={entering}
                lowQuality={graphicsMode === "low"}
                reducedMotion={reducedMotion}
                tabVisible={tabVisible}
              />
            </Suspense>
          </SceneErrorBoundary>
        )}
      </div>

      {/* Portal Video Overlay when transitioning through the glass */}
      {showPortalVideo && (
        <div className="fixed inset-0 z-30 bg-[#060f1e] animate-fade-in">
          <CinematicVideo
            src={asset("/videos/enter-the-globe.mp4")}
            poster={asset("/images/village-inside-globe-closeup.webp")}
            alt="الدخول إلى كرة الثلج"
            loop={false}
            autoPlay
            priority
            onEnded={() => goToScene("village")}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#060f1e]/80 via-transparent to-[#060f1e]/50" />
          <button
            type="button"
            onClick={handleSkip}
            className="fixed top-[72px] left-4 z-40 flex min-h-[44px] items-center gap-2 border border-[#d8b778]/50 bg-[#071121]/90 px-4 py-2 text-xs font-bold text-[#f0d7a2] hover:border-[#f0d7a2]"
          >
            <FastForward className="h-3.5 w-3.5" />
            تخطي
          </button>
        </div>
      )}

      {/* Subtle gradient scrims for crisp readability */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-44 sm:h-52 bg-gradient-to-b from-[#060f1e]/92 via-[#060f1e]/50 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-60 sm:h-72 bg-gradient-to-t from-[#060f1e] via-[#060f1e]/80 to-transparent" />

      {/* Top Editorial Display Copy */}
      <div className="relative z-20 mx-auto mt-2 sm:mt-8 max-w-[65ch] px-4 text-center">
        <p className="font-display text-[11px] sm:text-sm tracking-[0.26em] sm:tracking-[0.3em] text-[#d8b778] uppercase">
          A LITTLE WORLD MADE FOR RENAD
        </p>
        <div className="mx-auto mt-2.5 h-[1px] w-14 sm:w-16 bg-[#d8b778]/55" />
        <h1 className="mt-3 text-[clamp(1.15rem,4vw,1.875rem)] font-bold leading-relaxed text-[#f4f1ea]">
          عملتلك حاجة مختلفة المرة دي… ادخلي شوفيها بنفسك
        </h1>
      </div>

      {/* Bottom Interactive Controls */}
      <div className="relative z-20 mx-auto mb-1 flex w-full max-w-md flex-col items-center gap-2.5 px-4 text-center">
        {firstHintVisible && graphicsMode !== "2d" && !entering && (
          <p className="inline-flex items-center gap-1.5 border border-[#d8b778]/25 bg-[#081326]/85 px-3 py-1 text-[11px] sm:text-xs text-[#8ac6e3]">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#d8b778]" />
            اسحبي الشاشة عشان تلفي كرة الثلج قبل ما تدخلي
          </p>
        )}

        <button
          type="button"
          onClick={handleEnterWorld}
          disabled={entering}
          className="group relative inline-flex min-h-[50px] w-full sm:w-auto sm:min-w-[240px] items-center justify-center gap-3 border border-[#f0d7a2] bg-[#6c182a] px-8 py-3 text-base font-bold text-[#f4f1ea] shadow-[0_14px_40px_rgba(0,0,0,0.55)] transition-all hover:bg-[#821e33] active:scale-[0.98] disabled:opacity-70"
        >
          <span>{entering ? "بندخل القرية..." : "ادخلي عالمك"}</span>
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
        </button>

        <button
          type="button"
          onClick={handleSkip}
          className="inline-flex min-h-[44px] items-center gap-1.5 px-3 py-2 text-xs text-[#f4f1ea]/75 transition-colors hover:text-[#f0d7a2]"
        >
          <FastForward className="h-3.5 w-3.5" />
          <span>تخطي الدخول والانتقال مباشرة للقرية</span>
        </button>
      </div>
    </section>
  );
}
