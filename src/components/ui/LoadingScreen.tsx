"use client";

import { asset } from "@/lib/asset";
import React, { useEffect, useState } from "react";
import { useExperience } from "@/state/experience-context";

const FIRST_SCENE_PRELOAD = [
  asset("/images/loading-screen.webp"),
  asset("/images/snow-globe.webp"),
  asset("/images/world-master-reference.webp"),
];

export function LoadingScreen() {
  const { isLoaded, finishLoading, reducedMotion } = useExperience();
  const [progress, setProgress] = useState(12);
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    if (isLoaded) return;

    let completed = 0;
    let cancelled = false;

    const finish = () => {
      if (cancelled) return;
      setProgress(100);
      setFadingOut(true);
      window.setTimeout(
        () => {
          if (!cancelled) finishLoading();
        },
        reducedMotion ? 80 : 480
      );
    };

    const maxWaitTimer = window.setTimeout(finish, 2600);

    FIRST_SCENE_PRELOAD.forEach((src) => {
      const img = new Image();
      const onDone = () => {
        if (cancelled) return;
        completed += 1;
        setProgress(
          Math.min(95, Math.round(20 + (completed / FIRST_SCENE_PRELOAD.length) * 75))
        );
        if (completed >= FIRST_SCENE_PRELOAD.length) {
          window.clearTimeout(maxWaitTimer);
          window.setTimeout(finish, reducedMotion ? 60 : 350);
        }
      };
      img.onload = onDone;
      img.onerror = onDone;
      img.src = src;
    });

    return () => {
      cancelled = true;
      window.clearTimeout(maxWaitTimer);
    };
  }, [finishLoading, isLoaded, reducedMotion]);

  if (isLoaded) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#060e1c] transition-opacity duration-500 ${
        fadingOut ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      role="status"
      aria-live="polite"
      aria-label="جاري تجهيز عالم ريناد"
    >
      <img
        src={asset("/images/loading-screen.webp")}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover opacity-80"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#060e1c]/75 via-[#060e1c]/45 to-[#060e1c]/85" />

      <div className="relative z-10 flex w-full max-w-sm flex-col items-center px-6 text-center -mt-12">
        <p className="font-display text-xs tracking-[0.34em] text-[#d8b778] uppercase">
          12 . 12 . 2026
        </p>
        <h1 className="mt-3 font-display text-2xl sm:text-3xl tracking-[0.14em] text-[#f4f1ea]">
          RENAD&apos;S CHRISTMAS DREAM
        </h1>
        <p className="mt-2 text-sm text-[#f4f1ea]/80">
          لحظة صغيرة… العالم بيتجهزلك
        </p>

        <div className="mt-7 h-[2px] w-56 overflow-hidden bg-[#f4f1ea]/15" dir="ltr">
          <div
            className="h-full bg-gradient-to-r from-[#8f2339] via-[#d8b778] to-[#f0d7a2] transition-[width] duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="mt-2 text-[11px] tabular-nums tracking-[0.2em] text-[#d8b778]/85">
          {progress}%
        </span>
      </div>
    </div>
  );
}
