"use client";

import React, { useEffect, useRef, useState } from "react";
import { useExperience } from "@/state/experience-context";

interface CinematicVideoProps {
  src?: string;
  poster: string;
  alt?: string;
  loop?: boolean;
  autoPlay?: boolean;
  onEnded?: () => void;
  className?: string;
  priority?: boolean;
}

/**
 * Silent, mobile-safe video player with WebP poster, tab-visibility pause,
 * reduced-motion respect, and automatic image fallback.
 */
export function CinematicVideo({
  src,
  poster,
  alt = "",
  loop = true,
  autoPlay = true,
  onEnded,
  className = "h-full w-full object-cover",
  priority = false,
}: CinematicVideoProps) {
  const { tabVisible, reducedMotion } = useExperience();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !src || failed) return;

    if (!tabVisible || reducedMotion || !autoPlay) {
      el.pause();
      return;
    }

    el.play().catch(() => {
      // Ignore autoplay restriction on muted clips; poster remains visible
    });
  }, [autoPlay, failed, reducedMotion, src, tabVisible]);

  if (!src || failed || reducedMotion) {
    return (
      <img
        src={poster}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        className={className}
      />
    );
  }

  return (
    <video
      ref={videoRef}
      src={src}
      poster={poster}
      muted
      playsInline
      loop={loop}
      autoPlay={autoPlay}
      preload={priority ? "auto" : "metadata"}
      onEnded={onEnded}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
