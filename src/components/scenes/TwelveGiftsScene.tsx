"use client";

import { asset } from "@/lib/asset";
import React, { Suspense, useState } from "react";
import {
  ArrowLeft,
  Check,
  Film,
  Gift,
  Grid2x2,
  KeyRound,
  Layers,
  X,
} from "lucide-react";
import { MAGICAL_GIFTS, type GiftItem } from "@/data/gifts";
import { useExperience } from "@/state/experience-context";
import { useAudioController } from "@/components/audio/AudioProvider";
import { SceneErrorBoundary } from "@/components/ui/SceneErrorBoundary";
import { CinematicVideo } from "@/components/ui/CinematicVideo";
import { playUiSfx } from "@/lib/sfx";

const LazyGiftsCanvas = React.lazy(() =>
  import("@/components/three/TwelveGiftsCanvas").then((m) => ({
    default: m.TwelveGiftsCanvas,
  }))
);

const CARD_THEME_STYLES: Record<GiftItem["theme"], string> = {
  burgundy: "border-[#d8b778]/50 bg-[#4c1220]",
  evergreen: "border-[#d8b778]/45 bg-[#113127]",
  navy: "border-[#d8b778]/45 bg-[#0f203b]",
  ivory: "border-[#d8b778]/60 bg-[#2b241d]",
};

export function TwelveGiftsScene() {
  const {
    goToScene,
    openedGifts,
    openGift,
    secretRoomUnlocked,
    unlockSecretRoom,
    graphicsMode,
    reducedMotion,
    tabVisible,
    sfxEnabled,
  } = useExperience();
  const { pauseForExternalClip, resumeAfterExternalClip } = useAudioController();

  const [activeGift, setActiveGift] = useState<GiftItem | null>(null);
  const [selectedReply, setSelectedReply] = useState<string | null>(null);
  const [showClip, setShowClip] = useState(false);
  const [viewMode, setViewMode] = useState<"3d" | "grid">(
    graphicsMode === "2d" ? "grid" : "3d"
  );

  const effectiveView = graphicsMode === "2d" ? "grid" : viewMode;

  const handleOpenGift = (gift: GiftItem) => {
    playUiSfx(gift.id === 12 ? "star" : "gift", sfxEnabled);
    openGift(gift.id);
    setActiveGift(gift);
    setSelectedReply(null);
    setShowClip(false);
  };

  const closeModal = () => {
    resumeAfterExternalClip();
    setActiveGift(null);
  };

  const progressPct = Math.round((openedGifts.length / MAGICAL_GIFTS.length) * 100);

  const fallbackGrid = (
    <div className="mx-auto max-w-5xl px-3 sm:px-4 pb-8 pt-3 sm:pt-4">
      <div className="mb-4 overflow-hidden border border-[#d8b778]/30 bg-[#081224]">
        <img
          src={asset("/images/twelve-gifts.webp")}
          alt="مجموعة الهدايا الاثنتي عشرة"
          className="h-36 sm:h-56 w-full object-cover opacity-90"
        />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-3">
        {MAGICAL_GIFTS.map((gift) => {
          const isOpened = openedGifts.includes(gift.id);
          return (
            <button
              key={gift.id}
              type="button"
              onClick={() => handleOpenGift(gift)}
              className={`group relative flex min-h-[108px] sm:min-h-[116px] flex-col justify-between border p-3 sm:p-3.5 text-right transition-transform active:scale-[0.98] hover:-translate-y-0.5 ${
                CARD_THEME_STYLES[gift.theme]
              } ${isOpened ? "ring-1 ring-[#f0d7a2]" : ""}`}
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-xs tracking-[0.2em] text-[#d8b778]">
                  {String(gift.id).padStart(2, "0")}
                </span>
                {isOpened ? (
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#d8b778] text-[#07101f]">
                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                  </span>
                ) : gift.id === 12 ? (
                  <KeyRound className="h-4 w-4 text-[#f0d7a2]" />
                ) : (
                  <Gift className="h-4 w-4 text-[#d8b778]/85" />
                )}
              </div>

              <div>
                <p className="text-sm font-bold text-[#f4f1ea]">{gift.label}</p>
                <p className="mt-0.5 text-[11px] text-[#f0d7a2]/80 line-clamp-2">
                  {isOpened ? gift.title : "اضغطي لفتح الصندوق"}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <section
      className="relative min-h-dvh w-full overflow-hidden bg-[#071222] pt-16 pb-32"
      aria-label="المشهد الثالث — ١٢ هدية سحرية"
    >
      {/* Top Header & 0/12 Progress Strip */}
      <div className="relative z-20 mx-auto max-w-7xl px-3 sm:px-4 pt-3 sm:pt-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border border-[#d8b778]/35 bg-[#081224]/92 px-3.5 py-3 sm:px-4 sm:py-3.5">
          <div>
            <p className="font-display text-[10px] sm:text-[11px] tracking-[0.26em] text-[#d8b778] uppercase">
              SCENE 03 • 12 MAGICAL GIFTS
            </p>
            <h2 className="mt-0.5 text-base sm:text-xl font-bold text-[#f4f1ea]">
              اثنا عشر صندوقاً… افتحيهم على راحتك
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#f4f1ea]/80">
              اضغطي على أي صندوق علشان غطاه يتفتح، والهدية رقم ١٢ فيها مفتاح الغرفة السرية.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="min-w-[125px] flex-1 sm:flex-none border border-[#d8b778]/35 bg-[#0d1b31] px-3 py-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-[#f4f1ea]">التقدم</span>
                <span className="text-[#f0d7a2] tabular-nums">
                  {openedGifts.length}/12
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full bg-[#1a2e4d]" dir="ltr">
                <div
                  className="h-full bg-gradient-to-r from-[#8f2339] to-[#f0d7a2] transition-[width] duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {graphicsMode !== "2d" && (
              <button
                type="button"
                onClick={() =>
                  setViewMode((v) => (v === "3d" ? "grid" : "3d"))
                }
                className="flex min-h-[44px] items-center gap-1.5 border border-[#d8b778]/35 bg-[#0d1b31] px-3 text-xs font-bold text-[#f0d7a2] hover:border-[#f0d7a2]"
              >
                {effectiveView === "3d" ? (
                  <>
                    <Grid2x2 className="h-4 w-4" />
                    <span>عرض القائمة</span>
                  </>
                ) : (
                  <>
                    <Layers className="h-4 w-4" />
                    <span>العرض 3D</span>
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                playUiSfx("tap", sfxEnabled);
                goToScene("museum");
              }}
              className="flex min-h-[44px] items-center gap-2 border border-[#f0d7a2] bg-[#6c182a] px-3.5 sm:px-4 text-xs sm:text-sm font-bold text-[#f4f1ea] hover:bg-[#821e33]"
            >
              <span>متابعة للمتحف</span>
              <ArrowLeft className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main 3D Stage or Organized Card Grid */}
      {effectiveView === "grid" ? (
        <div className="relative z-10">{fallbackGrid}</div>
      ) : (
        <div className="relative z-10">
          <div className="h-[52dvh] min-h-[320px] sm:h-[60dvh] sm:min-h-[400px] w-full">
            <SceneErrorBoundary fallback={fallbackGrid}>
              <Suspense fallback={fallbackGrid}>
                <LazyGiftsCanvas
                  openedIds={openedGifts}
                  activeGiftId={activeGift?.id ?? null}
                  onSelectGift={handleOpenGift}
                  lowQuality={graphicsMode === "low"}
                  reducedMotion={reducedMotion}
                  tabVisible={tabVisible}
                />
              </Suspense>
            </SceneErrorBoundary>
          </div>

          <div className="mx-auto mt-2 flex max-w-4xl flex-wrap justify-center gap-1.5 px-3">
            {MAGICAL_GIFTS.map((gift) => {
              const isOpened = openedGifts.includes(gift.id);
              return (
                <button
                  key={gift.id}
                  type="button"
                  onClick={() => handleOpenGift(gift)}
                  aria-label={gift.label}
                  className={`h-10 min-w-[40px] border px-2 text-xs font-bold transition-colors ${
                    activeGift?.id === gift.id
                      ? "border-[#f0d7a2] bg-[#6c182a] text-[#f4f1ea]"
                      : isOpened
                        ? "border-[#d8b778]/65 bg-[#12362a] text-[#f0d7a2]"
                        : "border-[#d8b778]/30 bg-[#081224] text-[#f4f1ea]/80 hover:border-[#d8b778]"
                  }`}
                >
                  {gift.id}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Secret Room Quick Unlock Banner once Gift 12 is opened */}
      {secretRoomUnlocked && (
        <div className="relative z-20 mx-auto mt-4 max-w-xl px-3 sm:px-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border border-[#f0d7a2]/70 bg-[#123026]/95 px-4 py-3">
            <div className="flex items-center gap-2.5">
              <KeyRound className="h-5 w-5 shrink-0 text-[#f0d7a2]" />
              <p className="text-xs sm:text-sm font-bold text-[#f4f1ea]">
                مفتاح الغرفة السرية بقى معاكي! تقدري تزوري المتحف أو تدخلي الغرفة مباشرة.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                playUiSfx("star", sfxEnabled);
                goToScene("secret-room");
              }}
              className="min-h-[42px] w-full sm:w-auto shrink-0 border border-[#f0d7a2] bg-[#6c182a] px-4 py-2 text-xs font-bold text-[#f4f1ea]"
            >
              ادخلي الغرفة السرية
            </button>
          </div>
        </div>
      )}

      {/* Gift Reveal Modal — safely scrollable on 320px/landscape phones */}
      {activeGift && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#040a14]/88 p-3 sm:p-4"
          onClick={closeModal}
        >
          <div
            className="relative max-h-[86dvh] w-full max-w-lg overflow-y-auto border border-[#d8b778]/70 bg-[#081224] shadow-[0_24px_70px_rgba(0,0,0,0.8)]"
            onClick={(e) => e.stopPropagation()}
          >
            {(activeGift.image || showClip) && (
              <div className="relative h-44 sm:h-52 w-full border-b border-[#d8b778]/30 bg-[#050c17]">
                {showClip ? (
                  <CinematicVideo
                    src={
                      activeGift.unlocksSecretRoom
                        ? asset("/videos/star-discovery.mp4")
                        : asset("/videos/gift-opening.mp4")
                    }
                    poster={
                      activeGift.image ?? asset("/videos/posters/gift-opening.webp")
                    }
                    alt={activeGift.title}
                    loop
                    autoPlay
                  />
                ) : activeGift.image ? (
                  <img
                    src={activeGift.image}
                    alt={activeGift.title}
                    className="h-full w-full object-contain bg-[#081224]"
                  />
                ) : null}
              </div>
            )}

            <div className="p-4 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-display text-xs tracking-[0.24em] text-[#d8b778] uppercase">
                    GIFT {String(activeGift.id).padStart(2, "0")} OF 12
                  </p>
                  <h3 className="mt-1 text-lg sm:text-xl font-bold text-[#f4f1ea]">
                    {activeGift.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  aria-label="إغلاق الهدية"
                  className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#d8b778]/35 text-[#f4f1ea] hover:border-[#f0d7a2]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#f4f1ea]/90">
                {activeGift.message}
              </p>

              {activeGift.question && (
                <div className="mt-4 border border-[#d8b778]/30 bg-[#0d1b31] p-3.5 sm:p-4">
                  <p className="text-sm font-bold text-[#f0d7a2]">
                    {activeGift.question.prompt}
                  </p>
                  <div className="mt-3 flex flex-col sm:flex-row gap-2">
                    {activeGift.question.options.map((opt) => (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => {
                          playUiSfx("chime", sfxEnabled);
                          setSelectedReply(opt.reply);
                        }}
                        className="flex-1 min-h-[44px] border border-[#d8b778]/45 bg-[#081224] px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[#f4f1ea] transition-colors hover:border-[#f0d7a2] hover:bg-[#6c182a]"
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  {selectedReply && (
                    <p className="mt-3 border-r-2 border-[#d8b778] pr-3 text-sm leading-relaxed text-[#f4f1ea]">
                      {selectedReply}
                    </p>
                  )}
                </div>
              )}

              {activeGift.audioClip && (
                <div className="mt-4">
                  <audio
                    controls
                    src={activeGift.audioClip}
                    onPlay={pauseForExternalClip}
                    onPause={resumeAfterExternalClip}
                    onEnded={resumeAfterExternalClip}
                    className="w-full h-10"
                  />
                </div>
              )}

              {activeGift.subNote && (
                <p className="mt-4 text-xs text-[#d8b778]/90">
                  {activeGift.subNote}
                </p>
              )}

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#d8b778]/20 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    playUiSfx("tap", sfxEnabled);
                    setShowClip((v) => !v);
                  }}
                  className="flex min-h-[42px] items-center gap-1.5 border border-[#d8b778]/35 px-3 py-2 text-xs text-[#f0d7a2] hover:border-[#f0d7a2]"
                >
                  <Film className="h-3.5 w-3.5" />
                  <span>{showClip ? "إخفاء اللقطة" : "عرض لقطة فتح الهدية"}</span>
                </button>

                {activeGift.unlocksSecretRoom ? (
                  <button
                    type="button"
                    onClick={() => {
                      unlockSecretRoom();
                      closeModal();
                      goToScene("secret-room");
                    }}
                    className="flex min-h-[44px] items-center gap-2 border border-[#f0d7a2] bg-[#6c182a] px-5 py-2.5 text-xs sm:text-sm font-bold text-[#f4f1ea]"
                  >
                    <KeyRound className="h-4 w-4" />
                    <span>افتحي الغرفة السرية</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={closeModal}
                    className="min-h-[42px] border border-[#d8b778] bg-[#143c2e] px-5 py-2 text-xs font-bold text-[#f4f1ea]"
                  >
                    اختاري هدية تانية
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
