export interface TrackConfig {
  src: string;
  coverImage: string;
  title: string;
  artist: string;
  dedication: string;
  defaultVolume: number;
  letterDuckRatio: number;
}

/**
 * Editable song metadata for the persistent Spotify-style bottom player.
 * The audio file is supplied by the user at public/audio/renad-song.mp3.
 */
export const RENAD_TRACK: TrackConfig = {
  src: "/audio/renad-song.mp3",
  coverImage: "/audio/song-cover.webp",
  title: "الكلام ليك",
  artist: "عمرو دياب",
  dedication: "إهداء لريناد • 12.12.2026",
  defaultVolume: 0.78,
  letterDuckRatio: 0.35,
};
