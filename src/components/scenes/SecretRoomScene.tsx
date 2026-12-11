"use client";

import { asset } from "@/lib/asset";
import React, { useState } from "react";
import {
  ArrowLeft,
  Check,
  FastForward,
  KeyRound,
  Mail,
  Sparkles,
  X,
} from "lucide-react";
import {
  REQUIRED_DISCOVERIES_BEFORE_DRAWER,
  SECRET_ROOM_OBJECTS,
  type SecretRoomObject,
} from "@/data/secret-room";
import { useExperience } from "@/state/experience-context";
import { CinematicVideo } from "@/components/ui/CinematicVideo";
import { playUiSfx } from "@/lib/sfx";

export function SecretRoomScene() {
  const {
    goToScene,
    secretClues,
    discoverSecretClue,
    reducedMotion,
    sfxEnabled,
  } = useExperience();

  const [showIntroClip, setShowIntroClip] = useState(!reducedMotion);
  const [selectedObj, setSelectedObj] = useState<SecretRoomObject | null>(null);
  const [drawerOpening, setDrawerOpening] = useState(false);
  const [envelopeRevealed, setEnvelopeRevealed] = useState(false);

  const nonDrawerCluesFound = secretClues.filter((id) => id !== "drawer").length;
  const drawerReady = nonDrawerCluesFound >= REQUIRED_DISCOVERIES_BEFORE_DRAWER;

  const handleTapObject = (obj: SecretRoomObject) => {
    if (obj.isDrawer) {
      if (!drawerReady && !envelopeRevealed) {
        playUiSfx("tap", sfxEnabled);
        setSelectedObj({
          ...obj,
          message: `الدرج لسه مقفول… استكشفي على الأقل ${REQUIRED_DISCOVERIES_BEFORE_DRAWER} حاجات دافية في الغرفة الأول (باقي ${
            REQUIRED_DISCOVERIES_BEFORE_DRAWER - nonDrawerCluesFound
          })، أو اضغطي على زر الفتح المباشر تحت.`,
        });
        return;
      }

      playUiSfx("star", sfxEnabled);
      discoverSecretClue(obj.id);
      setSelectedObj(obj);
      if (!reducedMotion) {
        setDrawerOpening(true);
      } else {
        setEnvelopeRevealed(true);
      }
      return;
    }

    playUiSfx("chime", sfxEnabled);
    discoverSecretClue(obj.id);
    setSelectedObj(obj);
  };

  return (
    <section
      className="relative min-h-screen w-full overflow-hidden bg-[#0a0c12] pt-16 pb-32"
      aria-label="المشهد الخامس — الغرفة السرية"
    >
      {/* Entry cinematic reveal clip */}
      {showIntroClip && (
        <div className="fixed inset-0 z-30 bg-[#070b12]">
          <CinematicVideo
            src={asset("/videos/secret-room-reveal.mp4")}
            poster={asset("/images/secret-room.webp")}
            alt="دخول الغرفة السرية"
            loop={false}
            autoPlay
            onEnded={() => setShowIntroClip(false)}
          />
          <button
            type="button"
            onClick={() => setShowIntroClip(false)}
            className="fixed top-20 left-4 z-40 flex items-center gap-1.5 border border-[#d8b778]/55 bg-[#081224]/90 px-4 py-2 text-xs font-bold text-[#f0d7a2]"
          >
            <FastForward className="h-3.5 w-3.5" />
            <span>ادخلي الغرفة</span>
          </button>
        </div>
      )}

      {/* Secret Drawer Opening Video Overlay */}
      {drawerOpening && (
        <div className="fixed inset-0 z-40 bg-[#070b12]">
          <CinematicVideo
            src={asset("/videos/secret-drawer.mp4")}
            poster={asset("/images/envelope.webp")}
            alt="فتح الدرج السري وظهور الظرف"
            loop={false}
            autoPlay
            onEnded={() => {
              setDrawerOpening(false);
              setEnvelopeRevealed(true);
            }}
          />
          <button
            type="button"
            onClick={() => {
              setDrawerOpening(false);
              setEnvelopeRevealed(true);
            }}
            className="fixed top-20 left-4 z-50 flex items-center gap-1.5 border border-[#d8b778]/55 bg-[#081224]/90 px-4 py-2 text-xs font-bold text-[#f0d7a2]"
          >
            <FastForward className="h-3.5 w-3.5" />
            <span>اعرضي الظرف</span>
          </button>
        </div>
      )}

      <div className="mx-auto max-w-6xl px-4 pt-4">
        {/* Room Header & Discovery Progress */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border border-[#d8b778]/35 bg-[#120e0b]/92 px-4 py-3.5">
          <div>
            <p className="font-display text-[11px] tracking-[0.26em] text-[#d8b778] uppercase">
              SCENE 05 • THE SECRET ROOM
            </p>
            <h2 className="mt-1 text-lg sm:text-xl font-bold text-[#f4f1ea]">
              الغرفة السرية جوه البيت الخشبي
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#f4f1ea]/80">
              المسي العناصر المنوّرة في الغرفة علشان تفتحي الدرج السري وتلاقي الظرف.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex h-10 items-center gap-1.5 border border-[#d8b778]/40 bg-[#1c1510] px-3 text-xs font-bold text-[#f0d7a2]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>
                اكتشافات الغرفة: {Math.min(nonDrawerCluesFound, 4)}/4
              </span>
            </span>

            {!envelopeRevealed && (
              <button
                type="button"
                onClick={() => {
                  playUiSfx("star", sfxEnabled);
                  setEnvelopeRevealed(true);
                }}
                className="flex h-10 items-center gap-1.5 border border-[#d8b778]/50 bg-[#6c182a]/90 px-3.5 text-xs font-bold text-[#f4f1ea] hover:bg-[#821e33]"
              >
                <KeyRound className="h-3.5 w-3.5" />
                <span>افتحي الدرج مباشرة</span>
              </button>
            )}
          </div>
        </div>

        {/* Interactive Timber Room Stage with Obvious Yet Elegant Touch Targets */}
        <div className="relative mt-4 overflow-hidden border border-[#d8b778]/40 bg-[#0d0a08] shadow-[0_24px_65px_rgba(0,0,0,0.75)]">
          <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full">
            <img
              src={asset("/images/secret-room.webp")}
              alt="الغرفة السرية بالمدفأة والدرج الخشبي والشجرة الصغيرة"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b0907]/70 via-transparent to-[#0b0907]/25" />

            {SECRET_ROOM_OBJECTS.map((obj) => {
              const found = secretClues.includes(obj.id);
              const highlightDrawer = obj.isDrawer && drawerReady;
              return (
                <button
                  key={obj.id}
                  type="button"
                  onClick={() => handleTapObject(obj)}
                  style={{ left: `${obj.pos2D.x}%`, top: `${obj.pos2D.y}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 border px-2.5 py-2 text-xs font-bold shadow-[0_10px_25px_rgba(0,0,0,0.65)] transition-transform active:scale-95 ${
                    highlightDrawer
                      ? "border-[#f0d7a2] bg-[#6c182a] text-[#f4f1ea] scale-110 ring-2 ring-[#f0d7a2]/50"
                      : found
                        ? "border-[#d8b778] bg-[#12362a]/92 text-[#f0d7a2]"
                        : "border-[#d8b778]/85 bg-[#120e0b]/90 text-[#f4f1ea] hover:bg-[#6c182a]"
                  }`}
                >
                  {found ? (
                    <Check className="h-3.5 w-3.5 text-[#f0d7a2]" />
                  ) : (
                    <span className="h-2.5 w-2.5 rounded-full bg-[#f0d7a2] animate-pulse" />
                  )}
                  <span className="whitespace-nowrap">{obj.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Mobile Quick Object Buttons Row (ensures effortless touch even on narrow phones) */}
        <div className="mt-3 flex flex-wrap gap-2">
          {SECRET_ROOM_OBJECTS.map((obj) => {
            const found = secretClues.includes(obj.id);
            return (
              <button
                key={obj.id}
                type="button"
                onClick={() => handleTapObject(obj)}
                className={`flex items-center gap-1.5 border px-3 py-2 text-xs font-bold ${
                  obj.isDrawer && drawerReady
                    ? "border-[#f0d7a2] bg-[#6c182a] text-[#f4f1ea]"
                    : found
                      ? "border-[#d8b778]/65 bg-[#12362a] text-[#f0d7a2]"
                      : "border-[#d8b778]/30 bg-[#14100d] text-[#f4f1ea]/85"
                }`}
              >
                {found && <Check className="h-3.5 w-3.5" />}
                <span>{obj.label}</span>
              </button>
            );
          })}
        </div>

        {/* Selected Clue Note */}
        {selectedObj && !envelopeRevealed && (
          <div className="mt-4 flex items-start justify-between gap-4 border border-[#d8b778]/50 bg-[#14100d]/95 p-4">
            <div>
              <p className="text-xs font-bold text-[#d8b778]">
                {selectedObj.label}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[#f4f1ea]/90">
                {selectedObj.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedObj(null)}
              aria-label="إغلاق الملاحظة"
              className="flex h-8 w-8 shrink-0 items-center justify-center border border-[#d8b778]/35 text-[#f4f1ea]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Premium Ivory Envelope Reveal Card */}
        {envelopeRevealed && (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-[280px_1fr] gap-5 items-center border border-[#f0d7a2]/70 bg-[#120e0b]/95 p-5 shadow-[0_24px_60px_rgba(0,0,0,0.7)]">
            <div className="overflow-hidden border border-[#d8b778]/55 bg-[#080605]">
              <img
                src={asset("/images/envelope.webp")}
                alt="الظرف العاجي بختم شمع نبيتي"
                className="aspect-[4/5] w-full object-cover"
              />
            </div>

            <div>
              <p className="font-display text-xs tracking-[0.26em] text-[#d8b778] uppercase">
                SECRET DISCOVERY
              </p>
              <h3 className="mt-1.5 text-2xl font-bold text-[#f4f1ea]">
                لقيتي الظرف المخبّي في الدرج
              </h3>
              <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-[#f4f1ea]/85">
                ظرف عاجي مقفول بختم شمع نبيتي… وجواه كلام مكتوب ليكي انتي بس يا ريناد.
              </p>
              <button
                type="button"
                onClick={() => {
                  playUiSfx("seal", sfxEnabled);
                  goToScene("letter");
                }}
                className="mt-5 inline-flex min-h-[48px] items-center gap-2.5 border border-[#f0d7a2] bg-[#6c182a] px-6 py-3 text-sm sm:text-base font-bold text-[#f4f1ea] hover:bg-[#821e33]"
              >
                <Mail className="h-4 w-4" />
                <span>افتحي الظرف واقرأي الرسالة</span>
                <ArrowLeft className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
