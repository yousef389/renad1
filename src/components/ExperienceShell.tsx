"use client";

import React from "react";
import { AnimatePresence, motion } from "motion/react";
import { ExperienceProvider, useExperience } from "@/state/experience-context";
import { AudioProvider } from "@/components/audio/AudioProvider";
import { SpotifyAudioBar } from "@/components/audio/SpotifyAudioBar";
import { LoadingScreen } from "@/components/ui/LoadingScreen";
import { TopHud } from "@/components/ui/TopHud";
import { SnowGlobeScene } from "@/components/scenes/SnowGlobeScene";
import { ChristmasVillageScene } from "@/components/scenes/ChristmasVillageScene";
import { TwelveGiftsScene } from "@/components/scenes/TwelveGiftsScene";
import { MemoryMuseumScene } from "@/components/scenes/MemoryMuseumScene";
import { SecretRoomScene } from "@/components/scenes/SecretRoomScene";
import { MagicLetterScene } from "@/components/scenes/MagicLetterScene";
import { NorthernLightsScene } from "@/components/scenes/NorthernLightsScene";

function ActiveSceneRenderer() {
  const { currentScene, reducedMotion } = useExperience();

  const renderScene = () => {
    switch (currentScene) {
      case "snow-globe":
        return <SnowGlobeScene />;
      case "village":
        return <ChristmasVillageScene />;
      case "gifts":
        return <TwelveGiftsScene />;
      case "museum":
        return <MemoryMuseumScene />;
      case "secret-room":
        return <SecretRoomScene />;
      case "letter":
        return <MagicLetterScene />;
      case "finale":
        return <NorthernLightsScene />;
      default:
        return <SnowGlobeScene />;
    }
  };

  return (
    <main id="main-scene" className="min-h-screen w-full bg-[#060e1c]">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentScene}
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reducedMotion ? undefined : { opacity: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.45, ease: "easeOut" }}
        >
          {renderScene()}
        </motion.div>
      </AnimatePresence>
    </main>
  );
}

export function ExperienceShell() {
  return (
    <ExperienceProvider>
      <AudioProvider>
        <a
          href="#main-scene"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:right-2 focus:z-[200] focus:border focus:border-[#f0d7a2] focus:bg-[#081224] focus:px-4 focus:py-2 focus:text-xs focus:text-[#f4f1ea]"
        >
          تخطي إلى المحتوى الرئيسي
        </a>
        <LoadingScreen />
        <TopHud />
        <ActiveSceneRenderer />
        <SpotifyAudioBar />
      </AudioProvider>
    </ExperienceProvider>
  );
}
