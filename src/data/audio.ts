import { asset } from "@/lib/asset";

export interface TrackConfig {
  id: string;
  src: string;
  coverImage: string;
  title: string;
  artist: string;
  dedication: string;
  defaultVolume: number;
  letterDuckRatio: number;
}

/**
 * User-supplied background song configuration.
 * File located at public/audio/renad-song.mp3 (never replaced or fabricated).
 */
export const RENAD_TRACK: TrackConfig = {
  id: "renad-main-song",
  src: asset("/audio/renad-song.mp3"),
  coverImage: asset("/audio/song-cover.webp"),
  title: "الكلام ليك",
  artist: "عمرو دياب",
  dedication: "إهداء لريناد • 12.12.2026",
  defaultVolume: 0.78,
  letterDuckRatio: 0.35,
};

export const AUDIO_PLAYLIST: TrackConfig[] = [RENAD_TRACK];
