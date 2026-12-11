import { asset } from "@/lib/asset";

export type SceneId =
  | "snow-globe"
  | "village"
  | "gifts"
  | "museum"
  | "secret-room"
  | "letter"
  | "finale";

export interface SceneMeta {
  id: SceneId;
  index: number;
  arabicTitle: string;
  englishTitle: string;
  shortLabel: string;
  image: string;
  video?: string;
  poster?: string;
}

export const SCENES: SceneMeta[] = [
  {
    id: "snow-globe",
    index: 1,
    arabicTitle: "كرة الثلج",
    englishTitle: "THE SNOW GLOBE",
    shortLabel: "البداية",
    image: asset("/images/snow-globe.webp"),
    video: asset("/videos/enter-the-globe.mp4"),
    poster: asset("/videos/posters/enter-the-globe.webp"),
  },
  {
    id: "village",
    index: 2,
    arabicTitle: "القرية الشتوية",
    englishTitle: "THE CHRISTMAS VILLAGE",
    shortLabel: "القرية",
    image: asset("/images/village-overview.webp"),
    video: asset("/videos/village-reveal.mp4"),
    poster: asset("/videos/posters/village-reveal.webp"),
  },
  {
    id: "gifts",
    index: 3,
    arabicTitle: "١٢ هدية سحرية",
    englishTitle: "12 MAGICAL GIFTS",
    shortLabel: "الهدايا",
    image: asset("/images/twelve-gifts.webp"),
    video: asset("/videos/gift-opening.mp4"),
    poster: asset("/videos/posters/gift-opening.webp"),
  },
  {
    id: "museum",
    index: 4,
    arabicTitle: "متحف الذكريات",
    englishTitle: "THE MEMORY MUSEUM",
    shortLabel: "المتحف",
    image: asset("/images/memory-museum.webp"),
  },
  {
    id: "secret-room",
    index: 5,
    arabicTitle: "الغرفة السرية",
    englishTitle: "THE SECRET ROOM",
    shortLabel: "الغرفة",
    image: asset("/images/secret-room.webp"),
    video: asset("/videos/secret-room-reveal.mp4"),
    poster: asset("/videos/posters/secret-room-reveal.webp"),
  },
  {
    id: "letter",
    index: 6,
    arabicTitle: "الرسالة السحرية",
    englishTitle: "THE MAGIC LETTER",
    shortLabel: "الرسالة",
    image: asset("/images/envelope.webp"),
    video: asset("/videos/letter-opening.mp4"),
    poster: asset("/videos/posters/letter-opening.webp"),
  },
  {
    id: "finale",
    index: 7,
    arabicTitle: "الشفق القطبي",
    englishTitle: "THE NORTHERN LIGHTS",
    shortLabel: "النهاية",
    image: asset("/images/northern-lights.webp"),
    video: asset("/videos/aurora-loop.mp4"),
    poster: asset("/videos/posters/aurora-loop.webp"),
  },
];

export const SCENE_ORDER: SceneId[] = SCENES.map((s) => s.id);

export function getNextScene(id: SceneId): SceneId | null {
  const idx = SCENE_ORDER.indexOf(id);
  if (idx < 0 || idx >= SCENE_ORDER.length - 1) return null;
  return SCENE_ORDER[idx + 1];
}

export function getPrevScene(id: SceneId): SceneId | null {
  const idx = SCENE_ORDER.indexOf(id);
  if (idx <= 0) return null;
  return SCENE_ORDER[idx - 1];
}
