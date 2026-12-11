"use client";

import React, { useState } from "react";
import {
  Gift,
  Layers,
  Menu,
  Sparkles,
  Star,
  X,
  Zap,
} from "lucide-react";
import { SCENES, type SceneId } from "@/data/scenes";
import { useExperience, type GraphicsMode } from "@/state/experience-context";
import { playUiSfx } from "@/lib/sfx";

const GRAPHICS_LABELS: Record<GraphicsMode, string> = {
  high: "3D عالي",
  low: "3D خفيف",
  "2d": "وضع 2D",
};

export function TopHud() {
  const {
    currentScene,
    goToScene,
    openedGifts,
    discoveredHotspots,
    graphicsMode,
    setGraphicsMode,
    webglSupported,
    reducedMotion,
    setReducedMotion,
    sfxEnabled,
  } = useExperience();

  const [menuOpen, setMenuOpen] = useState(false);

  const cycleGraphicsMode = () => {
    playUiSfx("tap", sfxEnabled);
    if (!webglSupported) {
      setGraphicsMode("2d");
      return;
    }
    const order: GraphicsMode[] = ["high", "low", "2d"];
    const next = order[(order.indexOf(graphicsMode) + 1) % order.length];
    setGraphicsMode(next);
  };

  const handleSelectScene = (id: SceneId) => {
    playUiSfx("tap", sfxEnabled);
    goToScene(id);
    setMenuOpen(false);
  };

  const activeScene = SCENES.find((s) => s.id === currentScene) ?? SCENES[0];

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-40 border-b border-[#d8b778]/20 bg-[#071121]/88">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:px-5">
          {/* Brand mark + current chapter */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => handleSelectScene("snow-globe")}
              className="text-right group"
            >
              <span className="block font-display text-[11px] sm:text-xs tracking-[0.22em] text-[#d8b778] uppercase">
                RENAD • 12.12.2026
              </span>
              <span className="block text-xs sm:text-sm font-bold text-[#f4f1ea] group-hover:text-[#f0d7a2] transition-colors">
                {activeScene.index}. {activeScene.arabicTitle}
              </span>
            </button>
          </div>

          {/* Desktop 7-scene chapter rail */}
          <nav
            aria-label="التنقل بين مشاهد الرحلة"
            className="hidden lg:flex items-center gap-1"
          >
            {SCENES.map((scene) => {
              const isActive = scene.id === currentScene;
              return (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => handleSelectScene(scene.id)}
                  className={`px-2.5 py-1.5 text-xs transition-colors border ${
                    isActive
                      ? "border-[#d8b778] bg-[#6c182a]/85 text-[#f4f1ea] font-bold"
                      : "border-transparent text-[#f4f1ea]/70 hover:border-[#d8b778]/35 hover:text-[#f0d7a2]"
                  }`}
                >
                  <span className="ml-1 text-[10px] text-[#d8b778]">
                    0{scene.index}
                  </span>
                  {scene.shortLabel}
                </button>
              );
            })}
          </nav>

          {/* Right progress & performance toggles */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleSelectScene("village")}
              title="النجوم المكتشفة في القرية"
              className="hidden sm:flex h-9 items-center gap-1.5 border border-[#d8b778]/30 bg-[#0d1b31] px-2.5 text-xs text-[#f0d7a2]"
            >
              <Star className="h-3.5 w-3.5 fill-[#d8b778] text-[#d8b778]" />
              <span className="tabular-nums">{discoveredHotspots.length}/5</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectScene("gifts")}
              title="الهدايا المفتوحة"
              className="flex h-9 items-center gap-1.5 border border-[#d8b778]/30 bg-[#0d1b31] px-2.5 text-xs text-[#f0d7a2]"
            >
              <Gift className="h-3.5 w-3.5 text-[#d8b778]" />
              <span className="tabular-nums">{openedGifts.length}/12</span>
            </button>

            <button
              type="button"
              onClick={cycleGraphicsMode}
              title="تبديل جودة الجرافيكس (3D عالي / 3D خفيف / 2D)"
              className="hidden sm:flex h-9 items-center gap-1.5 border border-[#d8b778]/30 bg-[#0d1b31] px-2.5 text-xs text-[#f4f1ea]/85 hover:border-[#d8b778]"
            >
              <Layers className="h-3.5 w-3.5 text-[#8ac6e3]" />
              <span>{GRAPHICS_LABELS[graphicsMode]}</span>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? "إغلاق القائمة" : "فتح قائمة المشاهد والإعدادات"}
              className="flex h-9 w-9 items-center justify-center border border-[#d8b778]/35 bg-[#0d1b31] text-[#f4f1ea] lg:hidden"
            >
              {menuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#050c17]/90 lg:hidden"
          onClick={() => setMenuOpen(false)}
        >
          <div
            className="absolute top-0 right-0 h-full w-80 max-w-[85vw] border-l border-[#d8b778]/35 bg-[#081224] p-5 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#d8b778]/20 pb-3">
              <div>
                <p className="font-display text-xs tracking-[0.2em] text-[#d8b778]">
                  CHAPTERS
                </p>
                <p className="text-sm font-bold text-[#f4f1ea]">
                  فصول عالم ريناد
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="إغلاق القائمة"
                className="flex h-9 w-9 items-center justify-center border border-[#d8b778]/30 text-[#f4f1ea]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 flex flex-col gap-1.5">
              {SCENES.map((scene) => {
                const isActive = scene.id === currentScene;
                return (
                  <button
                    key={scene.id}
                    type="button"
                    onClick={() => handleSelectScene(scene.id)}
                    className={`flex items-center justify-between border px-3 py-3 text-right text-sm transition-colors ${
                      isActive
                        ? "border-[#d8b778] bg-[#6c182a]/85 text-[#f4f1ea] font-bold"
                        : "border-[#d8b778]/15 bg-[#0d1b31]/70 text-[#f4f1ea]/85"
                    }`}
                  >
                    <span>
                      <span className="ml-2 text-xs text-[#d8b778]">
                        0{scene.index}
                      </span>
                      {scene.arabicTitle}
                    </span>
                    <span className="font-display text-[10px] tracking-[0.15em] text-[#d8b778]/70">
                      {scene.englishTitle}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 border-t border-[#d8b778]/20 pt-4 space-y-2.5">
              <p className="text-xs font-bold text-[#d8b778]">إعدادات الأداء والحركة</p>
              <button
                type="button"
                onClick={cycleGraphicsMode}
                className="flex w-full items-center justify-between border border-[#d8b778]/30 bg-[#0d1b31] px-3 py-2.5 text-xs text-[#f4f1ea]"
              >
                <span className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-[#8ac6e3]" />
                  وضع الرسوميات
                </span>
                <span className="font-bold text-[#f0d7a2]">
                  {GRAPHICS_LABELS[graphicsMode]}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setReducedMotion(!reducedMotion)}
                className="flex w-full items-center justify-between border border-[#d8b778]/30 bg-[#0d1b31] px-3 py-2.5 text-xs text-[#f4f1ea]"
              >
                <span className="flex items-center gap-2">
                  {reducedMotion ? (
                    <Zap className="h-4 w-4 text-[#d8b778]" />
                  ) : (
                    <Sparkles className="h-4 w-4 text-[#d8b778]" />
                  )}
                  تقليل الحركة
                </span>
                <span className="font-bold text-[#f0d7a2]">
                  {reducedMotion ? "مفعّل" : "عادي"}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
