"use client";

import { asset } from "@/lib/asset";
import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Pencil,
  X,
} from "lucide-react";
import {
  EMPTY_FRAME_SLOTS,
  MEMORY_PHOTOS,
  type MemoryPhoto,
} from "@/data/memories";
import { useExperience } from "@/state/experience-context";
import { playUiSfx } from "@/lib/sfx";

const CAPTIONS_KEY = "renad-memory-captions-v1";

export function MemoryMuseumScene() {
  const { goToScene, unlockSecretRoom, sfxEnabled } = useExperience();

  const [photos, setPhotos] = useState<MemoryPhoto[]>(MEMORY_PHOTOS);
  const [captions, setCaptions] = useState<Record<string, string>>({});
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [editingCaption, setEditingCaption] = useState(false);

  const touchStartXRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CAPTIONS_KEY);
      if (saved) {
        setCaptions(JSON.parse(saved) as Record<string, string>);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const updateCaption = (id: string, value: string) => {
    setCaptions((prev) => {
      const next = { ...prev, [id]: value };
      try {
        window.localStorage.setItem(CAPTIONS_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const handleLocalUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const added: MemoryPhoto[] = Array.from(files).map((file, idx) => ({
      id: `local-${Date.now()}-${idx}`,
      src: URL.createObjectURL(file),
      title: file.name.replace(/\.[^.]+$/, ""),
      caption: "ذكرى حقيقية لينا ❤️",
      aspect: idx % 3 === 0 ? "portrait" : idx % 3 === 1 ? "landscape" : "square",
    }));

    playUiSfx("chime", sfxEnabled);
    setPhotos((prev) => [...prev, ...added]);
    e.target.value = "";
  };

  const navigateLightbox = (dir: -1 | 1) => {
    if (lightboxIdx === null || photos.length === 0) return;
    playUiSfx("tap", sfxEnabled);
    setEditingCaption(false);
    setLightboxIdx((lightboxIdx + dir + photos.length) % photos.length);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(dx) < 42) return;
    navigateLightbox(dx > 0 ? -1 : 1);
  };

  const activePhoto = lightboxIdx !== null ? photos[lightboxIdx] : null;

  return (
    <section
      className="relative min-h-screen w-full overflow-hidden bg-[#07111e] pt-16 pb-32"
      aria-label="المشهد الرابع — متحف الذكريات"
    >
      {/* Warm Gallery Backdrop */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <img
          src={asset("/images/gallery-background.webp")}
          alt=""
          aria-hidden="true"
          className="h-full w-full object-cover opacity-85"
        />
        <div className="absolute inset-0 bg-[#060f1c]/55" />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 pt-5">
        {/* Architectural Gallery Header Banner */}
        <div className="relative overflow-hidden border border-[#d8b778]/40 bg-[#0a1322]">
          <div className="relative h-56 sm:h-72 w-full">
            <img
              src={asset("/images/memory-museum.webp")}
              alt="قاعة متحف الذكريات الخشبية بإطارات ذهبية"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#081224] via-[#081224]/35 to-transparent" />
            <div className="absolute bottom-4 right-4 left-4 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
              <div>
                <p className="font-display text-[11px] tracking-[0.26em] text-[#d8b778] uppercase">
                  SCENE 04 • THE MEMORY MUSEUM
                </p>
                <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-[#f4f1ea]">
                  متحف الذكريات
                </h2>
                <p className="mt-1 max-w-xl text-xs sm:text-sm text-[#f4f1ea]/85">
                  المكان ده مخصص لصورنا الحقيقية فقط… مفيش فيه ولا صورة مولّدة أو مزيفة.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  aria-label="اختيار صور حقيقية للمعاينة"
                  onChange={handleLocalUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex h-10 items-center gap-2 border border-[#d8b778]/60 bg-[#081224]/92 px-3.5 text-xs font-bold text-[#f0d7a2] hover:border-[#f0d7a2]"
                >
                  <ImagePlus className="h-4 w-4" />
                  <span>معاينة صور حقيقية من جهازك</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playUiSfx("chime", sfxEnabled);
                    unlockSecretRoom();
                    goToScene("secret-room");
                  }}
                  className="flex h-10 items-center gap-2 border border-[#f0d7a2] bg-[#6c182a] px-4 text-xs sm:text-sm font-bold text-[#f4f1ea] hover:bg-[#821e33]"
                >
                  <span>ادخلي الغرفة السرية</span>
                  <ArrowLeft className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Real Photos Wall OR Curated Empty Walnut & Champagne-Gold Frames */}
        {photos.length > 0 ? (
          <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {photos.map((photo, index) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => {
                  playUiSfx("tap", sfxEnabled);
                  setLightboxIdx(index);
                  setEditingCaption(false);
                }}
                className="group text-right border-4 border-[#3c2517] bg-[#1a130e] p-2.5 shadow-[0_20px_45px_rgba(0,0,0,0.65)] ring-1 ring-[#d8b778]/55 transition-transform hover:-translate-y-1"
              >
                <div className="relative overflow-hidden border border-[#d8b778]/70 bg-[#07111e] aspect-[4/3]">
                  <img
                    src={photo.src}
                    alt={photo.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="mt-3 px-1">
                  <p className="text-sm font-bold text-[#f0d7a2]">
                    {photo.title}
                  </p>
                  <p className="mt-1 text-xs text-[#f4f1ea]/80 line-clamp-2">
                    {captions[photo.id] ?? photo.caption}
                  </p>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="mt-7 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
              {EMPTY_FRAME_SLOTS.map((slot) => (
                <div
                  key={slot.id}
                  className="border-4 border-[#3c2517] bg-[#17110d] p-3 shadow-[0_18px_40px_rgba(0,0,0,0.6)] ring-1 ring-[#d8b778]/45"
                >
                  <div
                    className={`flex flex-col items-center justify-center border border-[#d8b778]/60 bg-[#0c1728] p-6 text-center ${
                      slot.aspect === "portrait"
                        ? "aspect-[4/5]"
                        : slot.aspect === "landscape"
                          ? "aspect-[4/3]"
                          : "aspect-square"
                    }`}
                  >
                    <span className="h-px w-10 bg-[#d8b778]/55" />
                    <p className="mt-3 text-sm font-bold text-[#f0d7a2]">
                      {slot.plaqueTitle}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#f4f1ea]/70">
                      {slot.plaqueHint}
                    </p>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-4 border border-[#d8b778]/45 px-3 py-1.5 text-[11px] font-bold text-[#d8b778] hover:border-[#f0d7a2] hover:text-[#f4f1ea]"
                    >
                      اختاري صورة للمعاينة
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="border border-[#d8b778]/30 bg-[#081224]/92 p-4 text-xs sm:text-sm leading-relaxed text-[#f4f1ea]/85">
              <strong className="text-[#f0d7a2]">لإضافة صوركم الحقيقية بشكل دائم:</strong>{" "}
              ضع الصور داخل المجلد{" "}
              <code className="bg-[#0d1b31] px-1.5 py-0.5 text-[#8ac6e3]" dir="ltr">
                public/images/memories/
              </code>{" "}
              ثم أضف أسماءها في ملف{" "}
              <code className="bg-[#0d1b31] px-1.5 py-0.5 text-[#8ac6e3]" dir="ltr">
                src/data/memories.ts
              </code>
              — وستظهر تلقائياً داخل الإطارات الذهبية مع الـ Lightbox والتنقل بالسحب على الموبايل.
            </div>
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox with Mobile Swipe & Editable Caption */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#040a14]/95 p-4"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onClick={() => setLightboxIdx(null)}
        >
          <div
            className="relative w-full max-w-3xl border border-[#d8b778]/60 bg-[#081224] p-4 sm:p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#d8b778]/20">
              <p className="text-sm font-bold text-[#f0d7a2]">
                {activePhoto.title}{" "}
                <span className="text-xs text-[#f4f1ea]/60 tabular-nums">
                  ({(lightboxIdx ?? 0) + 1}/{photos.length})
                </span>
              </p>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label="إغلاق عرض الصورة"
                className="flex h-9 w-9 items-center justify-center border border-[#d8b778]/40 text-[#f4f1ea]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative mt-4 flex items-center justify-center bg-[#050c17]">
              <img
                src={activePhoto.src}
                alt={activePhoto.title}
                className="max-h-[58vh] w-auto object-contain"
              />
              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => navigateLightbox(-1)}
                    aria-label="الصورة السابقة"
                    className="absolute right-2 flex h-10 w-10 items-center justify-center border border-[#d8b778]/50 bg-[#081224]/85 text-[#f4f1ea]"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateLightbox(1)}
                    aria-label="الصورة التالية"
                    className="absolute left-2 flex h-10 w-10 items-center justify-center border border-[#d8b778]/50 bg-[#081224]/85 text-[#f4f1ea]"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {/* Editable Caption */}
            <div className="mt-4">
              {editingCaption ? (
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    aria-label="تعديل تعليق الذكرى"
                    value={captions[activePhoto.id] ?? activePhoto.caption}
                    onChange={(e) =>
                      updateCaption(activePhoto.id, e.target.value)
                    }
                    className="flex-1 border border-[#d8b778]/60 bg-[#0d1b31] px-3 py-2 text-sm text-[#f4f1ea] focus:outline-none focus:border-[#f0d7a2]"
                    placeholder="اكتبي تعليقك على الذكرى..."
                  />
                  <button
                    type="button"
                    onClick={() => setEditingCaption(false)}
                    className="border border-[#d8b778] bg-[#143c2e] px-4 py-2 text-xs font-bold text-[#f4f1ea]"
                  >
                    حفظ
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm text-[#f4f1ea]/90">
                    {captions[activePhoto.id] ?? activePhoto.caption}
                  </p>
                  <button
                    type="button"
                    onClick={() => setEditingCaption(true)}
                    className="flex shrink-0 items-center gap-1.5 border border-[#d8b778]/35 px-2.5 py-1.5 text-xs text-[#f0d7a2]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>تعديل التعليق</span>
                  </button>
                </div>
              )}
              {photos.length > 1 && (
                <p className="mt-2 text-[11px] text-[#f4f1ea]/50 text-center">
                  تقدر تسحب يمين أو شمال على الموبايل للتنقل بين الصور
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
