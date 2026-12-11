"use client";

import { asset } from "@/lib/asset";
import React, { Suspense, useState } from "react";
import { ArrowLeft, Compass, Film, Star, X } from "lucide-react";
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

  const handleSelectHotspot = (spot: VillageHotspot) => {
    playUiSfx("star", sfxEnabled);
    discoverHotspot(spot.id);
    setSelected(spot);
    setPreviewVideo(false);
  };

  const fallback2D = (
    <div className="relative h-full w-full overflow-hidden bg-[#071223]">
      <img
        src={asset("/images/village-overview.webp")}
        alt="قرية الكريسماس الشتوية"
        className="h-full w-full object-cover object-center"
      />
      <div className="absolute inset-0 bg-[#071223]/25" />

      {VILLAGE_HOTSPOTS.map((spot) => {
        const visited = discoveredHotspots.includes(spot.id);
        const isSelected = selected?.id === spot.id;
        return (
          <button
            key={spot.id}
            type="button"
            onClick={() => handleSelectHotspot(spot)}
            style={{ left: `${spot.pos2D.x}%`, top: `${spot.pos2D.y}%` }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 border px-2.5 py-1.5 text-xs font-bold shadow-lg transition-transform active:scale-95 ${
              isSelected
                ? "border-[#f0d7a2] bg-[#6c182a] text-[#f4f1ea] scale-105 z-20"
                : visited
                  ? "border-[#d8b778]/70 bg-[#0d2720]/90 text-[#f0d7a2] z-10"
                  : "border-[#d8b778]/85 bg-[#071121]/90 text-[#f4f1ea] z-10"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                visited ? "bg-[#f0d7a2]" : "bg-[#8ac6e3] animate-pulse"
              }`}
            />
            <span>{spot.label}</span>
          </button>
        );
      })}
    </div>
  );

  return (
    <section
      className="relative min-h-screen w-full overflow-hidden bg-[#071223] pt-16 pb-28 sm:pb-32"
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

      {/* Top Left / Right Village HUD */}
      <div className="pointer-events-none relative z-20 mx-auto flex max-w-7xl flex-col sm:flex-row sm:items-start sm:justify-between gap-3 px-4 pt-4">
        <div className="pointer-events-auto max-w-md border border-[#d8b778]/35 bg-[#071121]/90 px-4 py-3">
          <p className="font-display text-[11px] tracking-[0.26em] text-[#d8b778] uppercase">
            SCENE 02 • THE CHRISTMAS VILLAGE
          </p>
          <h2 className="mt-1 text-lg sm:text-xl font-bold text-[#f4f1ea]">
            استكشفي القرية الشتوية
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#f4f1ea]/80">
            اضغطي على أي نقطة منوّرة في الجزيرة علشان تقرّبي منها وتجمعي النجوم الخمسة.
          </p>

          {/* 5 Collectible Stars Row */}
          <div className="mt-3 flex items-center gap-2">
            {VILLAGE_HOTSPOTS.map((spot) => {
              const found = discoveredHotspots.includes(spot.id);
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => handleSelectHotspot(spot)}
                  title={spot.label}
                  className={`flex h-8 w-8 items-center justify-center border transition-colors ${
                    found
                      ? "border-[#d8b778] bg-[#d8b778]/15 text-[#f0d7a2]"
                      : "border-[#f4f1ea]/20 bg-[#0d1b31] text-[#f4f1ea]/30 hover:border-[#d8b778]/60"
                  }`}
                >
                  <Star
                    className={`h-4 w-4 ${found ? "fill-[#d8b778]" : ""}`}
                  />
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
              className="flex h-11 items-center gap-2 border border-[#d8b778]/40 bg-[#071121]/90 px-4 text-xs font-bold text-[#f0d7a2] hover:border-[#f0d7a2]"
            >
              <Compass className="h-4 w-4" />
              النظرة الكاملة للجزيرة
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              playUiSfx("chime", sfxEnabled);
              goToScene("gifts");
            }}
            className="flex h-11 items-center gap-2 border border-[#f0d7a2] bg-[#6c182a] px-5 text-xs sm:text-sm font-bold text-[#f4f1ea] shadow-lg hover:bg-[#821e33]"
          >
            <span>افتحي الـ ١٢ هدية</span>
            <ArrowLeft className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Selected Hotspot Message & Cinematic Clip Drawer */}
      {selected && (
        <div className="fixed bottom-24 sm:bottom-28 right-4 left-4 sm:left-auto sm:w-[400px] z-30 border border-[#d8b778]/60 bg-[#081224]/95 shadow-[0_20px_50px_rgba(0,0,0,0.75)]">
          <div className="relative h-44 w-full overflow-hidden border-b border-[#d8b778]/30 bg-[#050c17]">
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
              className="absolute top-2.5 left-2.5 flex h-8 w-8 items-center justify-center border border-[#d8b778]/50 bg-[#071121]/85 text-[#f4f1ea]"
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
                className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5 border border-[#d8b778]/60 bg-[#071121]/90 px-3 py-1.5 text-xs font-bold text-[#f0d7a2]"
              >
                <Film className="h-3.5 w-3.5" />
                {previewVideo ? "عرض الصورة" : "تشغيل اللقطة السينمائية"}
              </button>
            )}
          </div>

          <div className="p-4">
            <p className="text-[11px] font-bold text-[#d8b778]">
              {selected.subtitle}
            </p>
            <h3 className="mt-0.5 text-base font-bold text-[#f4f1ea]">
              {selected.label}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#f4f1ea]/90">
              {selected.message}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
