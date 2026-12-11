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
    image: "/images/snow-globe.webp",
    video: "/videos/enter-the-globe.mp4",
    poster: "/videos/posters/enter-the-globe.webp",
  },
  {
    id: "village",
    index: 2,
    arabicTitle: "القرية الشتوية",
    englishTitle: "THE CHRISTMAS VILLAGE",
    shortLabel: "القرية",
    image: "/images/village-overview.webp",
    video: "/videos/village-reveal.mp4",
    poster: "/videos/posters/village-reveal.webp",
  },
  {
    id: "gifts",
    index: 3,
    arabicTitle: "١٢ هدية سحرية",
    englishTitle: "12 MAGICAL GIFTS",
    shortLabel: "الهدايا",
    image: "/images/twelve-gifts.webp",
    video: "/videos/gift-opening.mp4",
    poster: "/videos/posters/gift-opening.webp",
  },
  {
    id: "museum",
    index: 4,
    arabicTitle: "متحف الذكريات",
    englishTitle: "THE MEMORY MUSEUM",
    shortLabel: "المتحف",
    image: "/images/memory-museum.webp",
  },
  {
    id: "secret-room",
    index: 5,
    arabicTitle: "الغرفة السرية",
    englishTitle: "THE SECRET ROOM",
    shortLabel: "الغرفة",
    image: "/images/secret-room.webp",
    video: "/videos/secret-room-reveal.mp4",
    poster: "/videos/posters/secret-room-reveal.webp",
  },
  {
    id: "letter",
    index: 6,
    arabicTitle: "الرسالة السحرية",
    englishTitle: "THE MAGIC LETTER",
    shortLabel: "الرسالة",
    image: "/images/envelope.webp",
    video: "/videos/letter-opening.mp4",
    poster: "/videos/posters/letter-opening.webp",
  },
  {
    id: "finale",
    index: 7,
    arabicTitle: "الشفق القطبي",
    englishTitle: "THE NORTHERN LIGHTS",
    shortLabel: "النهاية",
    image: "/images/northern-lights.webp",
    video: "/videos/aurora-loop.mp4",
    poster: "/videos/posters/aurora-loop.webp",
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
