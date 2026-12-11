"use client";

import { asset } from "@/lib/asset";
import React, { Suspense, useState } from "react";
import { ArrowLeft, ChevronDown, ChevronUp, Compass, Film, Star, X } from "lucide-react";
import { VILLAGE_HOTSPOTS, type VillageHotspot } from "@/data/village";
import { useExperience } from "@/state/experience-context";
import { SceneErrorBoundary } from "@/components/ui/SceneErrorBoundary";
import { CinematicVideo } from "@/components/ui/CinematicVideo";
import { playUiSfx } from "@/lib/sfx";

const LazyVillageCanvas = React.lazy(() =>
  import("@/components/three/ChristmasVillageCanvas").then((m) => ({
    default: m.ChristmasVillageCanvas,
  }))
);

export function ChristmasVillageScene() {
  const {
    goToScene,
    discoveredHotspots,
    discoverHotspot,
    graphicsMode,
    reducedMotion,
    tabVisible,
    sfxEnabled,
  } = useExperience();

  const [selected, setSelected] = useState<VillageHotspot | null>(null);
  const [previewVideo, setPreviewVideo] = useState(false);
  const [hudExpanded, setHudExpanded] = useState(false);

  const handleSelectHotspot = (spot: VillageHotspot) => {
    playUiSfx("star", sfxEnabled);
    discoverHotspot(spot.id);
    setSelected(spot);
    setPreviewVideo(false);
  };

  // Accurate 16:9 image stage so 2D pins align perfectly on 320px-430px portrait phones
  const fallback2D = (
    <div className="flex h-full w-full flex-col items-center justify-center bg-[#071223] px-3 pt-28 pb-24">
      <div className="relative w-full max-w-5xl aspect-video overflow-hidden border border-[#d8b778]/35 bg-[#050c17] shadow-2xl">
        <img
          src={asset("/images/village-overview.webp")}
          alt="قرية الكريسماس الشتوية"
          className="h-full w-full object-cover object-center"
        />
        <div className="pointer-events-none absolute inset-0 bg-[#071223]/20" />

        {VILLAGE_HOTSPOTS.map((spot, idx) => {
          const visited = discoveredHotspots.includes(spot.id);
          const isSelected = selected?.id === spot.id;
          return (
            <button
              key={spot.id}
              type="button"
              onClick={() => handleSelectHotspot(spot)}
              style={{ left: `${spot.pos2D.x}%`, top: `${spot.pos2D.y}%` }}
              aria-label={spot.label}
              className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center gap-1.5 border shadow-lg transition-transform active:scale-95 ${
                isSelected
                  ? "border-[#f0d7a2] bg-[#6c182a] text-[#f4f1ea] scale-110 z-20"
                  : visited
                    ? "border-[#d8b778]/80 bg-[#0d2720]/92 text-[#f0d7a2] z-10"
                    : "border-[#d8b778]/90 bg-[#071121]/92 text-[#f4f1ea] z-10"
              } h-8 w-8 rounded-full sm:h-auto sm:w-auto sm:rounded-none sm:px-2.5 sm:py-1.5 text-xs font-bold`}
            >
              <span className="sm:hidden text-[11px]">{idx + 1}</span>
              <span
                className={`hidden sm:inline-block h-2 w-2 rounded-full ${
                  visited ? "bg-[#f0d7a2]" : "bg-[#8ac6e3] animate-pulse"
                }`}
              />
              <span className="hidden sm:inline">{spot.label}</span>
            </button>
          );
        })}
      </div>

      {/* Mobile accessible pill strip beneath 2D stage */}
      <div className="mt-3 flex w-full max-w-5xl flex-wrap justify-center gap-1.5 sm:hidden">
        {VILLAGE_HOTSPOTS.map((spot, idx) => {
          const visited = discoveredHotspots.includes(spot.id);
          return (
            <button
              key={spot.id}
              type="button"
              onClick={() => handleSelectHotspot(spot)}
              className={`min-h-[38px] border px-2.5 py-1 text-xs font-bold ${
                selected?.id === spot.id
                  ? "border-[#f0d7a2] bg-[#6c182a] text-[#f4f1ea]"
                  : visited
                    ? "border-[#d8b778]/70 bg-[#0d2720] text-[#f0d7a2]"
                    : "border-[#d8b778]/35 bg-[#081224] text-[#f4f1ea]/85"
              }`}
            >
              {idx + 1}. {spot.label}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <section
      className="relative min-h-dvh w-full overflow-hidden bg-[#071223] pt-16 pb-28 sm:pb-32"
      aria-label="المشهد الثاني — القرية الشتوية"
    >
      {/* Fullscreen Interactive Village Stage */}
      <div className="absolute inset-0 z-0">
        {graphicsMode === "2d" ? (
          fallback2D
        ) : (
          <SceneErrorBoundary fallback={fallback2D}>
            <Suspense fallback={fallback2D}>
              <LazyVillageCanvas
                selectedHotspot={selected}
                discoveredIds={discoveredHotspots}
                onSelectHotspot={handleSelectHotspot}
                lowQuality={graphicsMode === "low"}
                reducedMotion={reducedMotion}
                tabVisible={tabVisible}
              />
            </Suspense>
          </SceneErrorBoundary>
        )}
      </div>

      {/* Top Village HUD — compact on mobile so 3D island remains clearly visible */}
      <div className="pointer-events-none relative z-20 mx-auto flex max-w-7xl flex-col sm:flex-row sm:items-start sm:justify-between gap-2.5 px-3 sm:px-4 pt-2.5 sm:pt-4">
        <div className="pointer-events-auto max-w-md border border-[#d8b778]/35 bg-[#071121]/92 px-3.5 py-2.5 sm:px-4 sm:py-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="font-display text-[10px] sm:text-[11px] tracking-[0.24em] text-[#d8b778] uppercase">
                SCENE 02 • THE CHRISTMAS VILLAGE
              </p>
              <h2 className="mt-0.5 text-base sm:text-xl font-bold text-[#f4f1ea]">
                استكشفي القرية الشتوية
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setHudExpanded((v) => !v)}
              aria-label={hudExpanded ? "تصغير تفاصيل القرية" : "عرض تفاصيل القرية"}
              className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#d8b778]/30 text-[#f0d7a2] sm:hidden"
            >
              {hudExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
          </div>

          <p className={`mt-1 text-xs sm:text-sm text-[#f4f1ea]/80 ${hudExpanded ? "block" : "hidden sm:block"}`}>
            اضغطي على أي نقطة منوّرة في الجزيرة علشان تقرّبي منها وتجمعي النجوم الخمسة.
          </p>

          {/* 5 Collectible Stars Row */}
          <div className="mt-2 flex flex-wrap items-center gap-1.5 sm:gap-2">
            {VILLAGE_HOTSPOTS.map((spot) => {
              const found = discoveredHotspots.includes(spot.id);
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => handleSelectHotspot(spot)}
                  title={spot.label}
                  aria-label={spot.label}
                  className={`flex h-9 w-9 items-center justify-center border transition-colors ${
                    found
                      ? "border-[#d8b778] bg-[#d8b778]/15 text-[#f0d7a2]"
                      : "border-[#f4f1ea]/20 bg-[#0d1b31] text-[#f4f1ea]/35 hover:border-[#d8b778]/60"
                  }`}
                >
                  <Star className={`h-4 w-4 ${found ? "fill-[#d8b778]" : ""}`} />
                </button>
              );
            })}
            <span className="mr-1 text-xs font-bold text-[#d8b778] tabular-nums">
              {discoveredHotspots.length}/5 نجوم
            </span>
          </div>
        </div>

        {/* Direct Scene Progression Control */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          {selected && (
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="flex min-h-[42px] items-center gap-1.5 border border-[#d8b778]/45 bg-[#071121]/92 px-3.5 text-xs font-bold text-[#f0d7a2] hover:border-[#f0d7a2]"
            >
              <Compass className="h-4 w-4" />
              <span>النظرة الكاملة</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              playUiSfx("chime", sfxEnabled);
              goToScene("gifts");
            }}
            className="flex min-h-[44px] items-center gap-2 border border-[#f0d7a2] bg-[#6c182a] px-4 sm:px-5 text-xs sm:text-sm font-bold text-[#f4f1ea] shadow-lg hover:bg-[#821e33]"
          >
            <span>افتحي الـ ١٢ هدية</span>
            <ArrowLeft className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Selected Hotspot Message & Cinematic Clip Card — cleared safely above Spotify bar */}
      {selected && (
        <div className="fixed bottom-[106px] sm:bottom-28 right-3 left-3 sm:left-auto sm:w-[400px] max-h-[54dvh] overflow-y-auto z-30 border border-[#d8b778]/60 bg-[#081224]/96 shadow-[0_20px_50px_rgba(0,0,0,0.8)]">
          <div className="relative h-36 sm:h-44 w-full overflow-hidden border-b border-[#d8b778]/30 bg-[#050c17]">
            {previewVideo && selected.video ? (
              <CinematicVideo
                src={selected.video}
                poster={selected.poster ?? selected.image}
                alt={selected.label}
                loop
                autoPlay
              />
            ) : (
              <img
                src={selected.image}
                alt={selected.label}
                className="h-full w-full object-cover"
              />
            )}
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="إغلاق البطاقة"
              className="absolute top-2 left-2 flex h-9 w-9 items-center justify-center border border-[#d8b778]/50 bg-[#071121]/90 text-[#f4f1ea]"
            >
              <X className="h-4 w-4" />
            </button>
            {selected.video && (
              <button
                type="button"
                onClick={() => {
                  playUiSfx("tap", sfxEnabled);
                  setPreviewVideo((v) => !v);
                }}
                className="absolute bottom-2 right-2 flex min-h-[36px] items-center gap-1.5 border border-[#d8b778]/60 bg-[#071121]/92 px-3 py-1 text-xs font-bold text-[#f0d7a2]"
              >
                <Film className="h-3.5 w-3.5" />
                {previewVideo ? "عرض الصورة" : "تشغيل اللقطة السينمائية"}
              </button>
            )}
          </div>

          <div className="p-3.5 sm:p-4">
            <p className="text-[11px] font-bold text-[#d8b778]">
              {selected.subtitle}
            </p>
            <h3 className="mt-0.5 text-base font-bold text-[#f4f1ea]">
              {selected.label}
            </h3>
            <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#f4f1ea]/90">
              {selected.message}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
