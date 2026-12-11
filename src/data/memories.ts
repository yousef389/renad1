export interface MemoryPhoto {
  id: string;
  src: string;
  title: string;
  caption: string;
  aspect: "portrait" | "landscape" | "square";
}

/**
 * REAL USER-SUPPLIED PHOTOS ONLY.
 * Never add AI-generated or synthetic couple photographs here.
 *
 * To add your real photos:
 * 1. Drop your image files inside `public/images/memories/` (e.g. `photo-1.jpg`, `photo-2.webp`).
 * 2. Add matching entries to `MEMORY_PHOTOS` below.
 *
 * Example:
 * {
 *   id: "mem-1",
 *   src: "/images/memories/photo-1.jpg",
 *   title: "لحظة بحبها",
 *   caption: "اكتب تعليقك الحقيقي هنا",
 *   aspect: "portrait",
 * }
 */
export const MEMORY_PHOTOS: MemoryPhoto[] = [];

export const EMPTY_FRAME_SLOTS = [
  {
    id: "slot-1",
    aspect: "portrait" as const,
    plaqueTitle: "الإطار الأول",
    plaqueHint: "جاهز لأول صورة حقيقية لينا",
  },
  {
    id: "slot-2",
    aspect: "landscape" as const,
    plaqueTitle: "الإطار الثاني",
    plaqueHint: "مكان ذكرى حقيقية تتحط هنا",
  },
  {
    id: "slot-3",
    aspect: "square" as const,
    plaqueTitle: "الإطار الثالث",
    plaqueHint: "أضيفي أو أضف صوركم في public/images/memories/",
  },
];
