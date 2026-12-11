"use client";

import { asset } from "@/lib/asset";
import React, { useEffect, useState } from "react";
import { ArrowLeft, BookOpen, FastForward, MailOpen } from "lucide-react";
import { MAGIC_LETTER } from "@/data/letter";
import { useExperience } from "@/state/experience-context";
import { useAudioController } from "@/components/audio/AudioProvider";
import { CinematicVideo } from "@/components/ui/CinematicVideo";
import { playUiSfx } from "@/lib/sfx";

type LetterStage = "sealed" | "opening" | "reading";

export function MagicLetterScene() {
  const { goToScene, reducedMotion, sfxEnabled } = useExperience();
  const { setDucked } = useAudioController();

  const [stage, setStage] = useState<LetterStage>("sealed");
  const [visibleLines, setVisibleLines] = useState(0);

  // Gently duck background song while in the Magic Letter scene, restore on exit
  useEffect(() => {
    setDucked(true);
    return () => {
      setDucked(false);
    };
  }, [setDucked]);

  // Progressive line-by-line reveal once the letter paper appears
  useEffect(() => {
    if (stage !== "reading") return;
    if (reducedMotion) {
      setVisibleLines(MAGIC_LETTER.lines.length);
      return;
    }
    if (visibleLines >= MAGIC_LETTER.lines.length) return;

    const timer = window.setTimeout(() => {
      setVisibleLines((prev) => Math.min(MAGIC_LETTER.lines.length, prev + 1));
    }, 680);

    return () => window.clearTimeout(timer);
  }, [reducedMotion, stage, visibleLines]);

  const handleOpenEnvelope = () => {
    playUiSfx("seal", sfxEnabled);
    if (reducedMotion) {
      setStage("reading");
      setVisibleLines(MAGIC_LETTER.lines.length);
      return;
    }
    setStage("opening");
  };

  const handleRevealAll = () => {
    playUiSfx("tap", sfxEnabled);
    setVisibleLines(MAGIC_LETTER.lines.length);
  };

  const allRevealed = visibleLines >= MAGIC_LETTER.lines.length;

  return (
    <section
      className="relative min-h-screen w-full overflow-hidden bg-[#0c0907] pt-16 pb-32"
      aria-label="المشهد السادس — الرسالة السحرية"
    >
      {/* Subtle warm ambient desk vignette */}
      <div className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(circle_at_center,rgba(216,183,120,0.12)_0%,rgba(12,9,7,0.96)_70%)]" />

      {/* STAGE 1: Sealed Ivory Envelope */}
      {stage === "sealed" && (
        <div className="relative z-10 mx-auto flex min-h-[calc(100vh-11rem)] max-w-3xl flex-col items-center justify-center px-4 py-6 text-center">
          <p className="font-display text-xs tracking-[0.28em] text-[#d8b778] uppercase">
            SCENE 06 • THE MAGIC LETTER
          </p>
          <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-[#f4f1ea]">
            رسالة مخصوصة {MAGIC_LETTER.recipient}
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm text-[#f4f1ea]/75">
            اضغطي على الظرف علشان تفتحي ختم الشمع النبيتي وتقرأي الكلام
          </p>

          <button
            type="button"
            onClick={handleOpenEnvelope}
            className="group relative mt-6 w-full max-w-sm overflow-hidden border border-[#d8b778]/65 bg-[#120d0a] shadow-[0_28px_70px_rgba(0,0,0,0.8)] transition-transform hover:scale-[1.015] active:scale-[0.99]"
          >
            <img
              src={asset("/images/envelope.webp")}
              alt="ظرف عاجي بختم شمع نبيتي"
              className="aspect-[4/5] w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#090605] via-[#090605]/70 to-transparent p-5">
              <span className="inline-flex items-center gap-2 border border-[#f0d7a2] bg-[#6c182a] px-5 py-2.5 text-sm font-bold text-[#f4f1ea]">
                <MailOpen className="h-4 w-4" />
                <span>افتحي الظرف</span>
              </span>
            </div>
          </button>
        </div>
      )}

      {/* STAGE 2: Cinematic Envelope Opening & Blank Paper Rise */}
      {stage === "opening" && (
        <div className="fixed inset-0 z-30 bg-[#090605]">
          <CinematicVideo
            src={asset("/videos/letter-opening.mp4")}
            poster={asset("/images/blank-letter.webp")}
            alt="فتح الظرف وظهور ورقة الرسالة"
            loop={false}
            autoPlay
            onEnded={() => {
              setStage("reading");
              setVisibleLines(1);
            }}
          />
          <button
            type="button"
            onClick={() => {
              setStage("reading");
              setVisibleLines(1);
            }}
            className="fixed top-20 left-4 z-40 flex items-center gap-1.5 border border-[#d8b778]/60 bg-[#081224]/90 px-4 py-2 text-xs font-bold text-[#f0d7a2]"
          >
            <FastForward className="h-3.5 w-3.5" />
            <span>اقرأي الرسالة فوراً</span>
          </button>
        </div>
      )}

      {/* STAGE 3: Live Arabic Letter Overlaid on Blank Ivory Cotton Paper */}
      {stage === "reading" && (
        <div className="relative z-10 mx-auto max-w-2xl px-4 py-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-display text-[11px] tracking-[0.26em] text-[#d8b778] uppercase">
                {MAGIC_LETTER.dateLabel} • FOR RENAD
              </p>
              <h2 className="text-lg font-bold text-[#f4f1ea]">
                كلام من القلب
              </h2>
            </div>

            {!allRevealed && (
              <button
                type="button"
                onClick={handleRevealAll}
                className="inline-flex min-h-[42px] items-center gap-2 border border-[#f0d7a2] bg-[#6c182a] px-5 py-2 text-xs sm:text-sm font-bold text-[#f4f1ea] hover:bg-[#821e33]"
              >
                <BookOpen className="h-4 w-4" />
                <span>كمّلي</span>
              </button>
            )}
          </div>

          {/* Cotton Letter Sheet Container */}
          <article className="relative overflow-hidden border border-[#d8b778]/60 bg-[#f4ede0] shadow-[0_28px_80px_rgba(0,0,0,0.82)]">
            <img
              src={asset("/images/blank-letter.webp")}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
            />

            {/* Crisp hairline champagne frame inside the ivory paper */}
            <div className="relative z-10 m-3 sm:m-6 border border-[#b9965b]/55 bg-[#f7f1e5]/82 px-5 py-7 sm:px-10 sm:py-10">
              <div className="mb-5 flex items-center justify-between border-b border-[#b9965b]/35 pb-3 text-xs text-[#6c182a]">
                <span className="font-bold">{MAGIC_LETTER.recipient}</span>
                <span className="font-display tracking-[0.22em]">
                  {MAGIC_LETTER.dateLabel}
                </span>
              </div>

              <div className="space-y-3 font-editorial text-lg sm:text-xl leading-loose text-[#241812]">
                {MAGIC_LETTER.lines.map((line, index) => {
                  const isShown = index < visibleLines;
                  return (
                    <p
                      key={index}
                      className={`transition-all duration-700 ${
                        isShown
                          ? "opacity-100 translate-y-0"
                          : "opacity-0 translate-y-2 pointer-events-none select-none h-0 overflow-hidden m-0"
                      } ${
                        index === 0 || index === MAGIC_LETTER.lines.length - 1
                          ? "font-bold text-[#6c182a]"
                          : ""
                      }`}
                    >
                      {line}
                    </p>
                  );
                })}
              </div>

              {allRevealed && (
                <div className="mt-8 flex items-center justify-between border-t border-[#b9965b]/35 pt-4">
                  <span className="font-editorial text-xl font-bold text-[#6c182a]">
                    — {MAGIC_LETTER.signature}
                  </span>
                  <span className="inline-block h-8 w-8 rounded-full border border-[#8f2339] bg-[#6c182a] shadow-inner" />
                </div>
              )}
            </div>
          </article>

          {/* Bottom Actions */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            {!allRevealed ? (
              <button
                type="button"
                onClick={handleRevealAll}
                className="inline-flex min-h-[46px] items-center gap-2 border border-[#d8b778] bg-[#143c2e] px-5 py-2.5 text-sm font-bold text-[#f4f1ea]"
              >
                <span>كمّلي — أظهري الرسالة كلها</span>
              </button>
            ) : (
              <span className="text-xs text-[#d8b778]/85">
                لسه في مشهد أخير تحت الشفق القطبي…
              </span>
            )}

            <button
              type="button"
              onClick={() => {
                playUiSfx("star", sfxEnabled);
                goToScene("finale");
              }}
              className="inline-flex min-h-[48px] items-center gap-2.5 border border-[#f0d7a2] bg-[#6c182a] px-6 py-3 text-sm sm:text-base font-bold text-[#f4f1ea] hover:bg-[#821e33]"
            >
              <span>المشهد الختامي — الشفق القطبي</span>
              <ArrowLeft className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
