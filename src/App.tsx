/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ConfigProvider, useBirthdayConfig } from "./context/ConfigContext";
import {
  FlowerCompanionProvider,
  useFlowerCompanion,
} from "./context/FlowerCompanionProvider";
import { audioEngine } from "./utils/audioEngine";
import { createScreenVariants } from "./utils/motionSystem";
import {
  HeartBurst,
  PersistentHud,
  PetalsCanvas,
  TapHeartsOverlay,
} from "./components/ScrapbookPrimitives";
import { CreatorEditorModal } from "./components/CreatorEditorModal";
import { FlowerCompanion } from "./components/FlowerCompanion";
import { WelcomeBackBanner } from "./components/ExtrasWidgets";
import {
  isSessionUnlocked,
  PasswordGate,
  setSessionUnlocked,
} from "./components/PasswordGate";
import { FlowerWallIntro } from "./entry/FlowerWallIntro";
import { INTRO_CONFIG } from "./entry/introConfig";
import { useIntroPlayed } from "./entry/useIntroPlayed";
import { PrologueBranchStage } from "./components/screens/PrologueBranchStage";
import { Screen1Card } from "./components/screens/Screen1Card";
import { Screen2Envelope } from "./components/screens/Screen2Envelope";
import { Screen3Surprise } from "./components/screens/Screen3Surprise";
import { Screen4Question } from "./components/screens/Screen4Question";
import { Screen5Chibi } from "./components/screens/Screen5Chibi";
import { Screen6Treasures } from "./components/screens/Screen6Treasures";
import { Screen7Memories } from "./components/screens/Screen7Memories";
import { Screen8Bouquet } from "./components/screens/Screen8Bouquet";
import { Screen9Photobooth } from "./components/screens/Screen9Photobooth";
import { Screen10Finale } from "./components/screens/Screen10Finale";

const ScrapbookStage: React.FC<{ onLockSite: () => void }> = ({ onLockSite }) => {
  const {
    config,
    progress,
    setScreen,
    resetStory,
    isMuted,
    setIsMuted,
    animationIntensity,
    effectiveMotionEnabled,
    dismissResumeBanner,
  } = useBirthdayConfig();

  const { triggerFlowerReaction } = useFlowerCompanion();
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [bursts, setBursts] = useState<HeartBurst[]>([]);
  const [navDirection, setNavDirection] = useState<number>(1);
  const lastMuteReactionRef = useRef(0);
  const gallerySoundtrackReactedRef = useRef(false);
  const { shouldShowIntro, isShortMode, markIntroPlayed, replayIntro } = useIntroPlayed(
    INTRO_CONFIG.repeatMode
  );
  const [revealStarted, setRevealStarted] = useState<boolean>(() => !shouldShowIntro);
  const appPhase: "intro" | "scrapbook" = shouldShowIntro ? "intro" : "scrapbook";
  const burstIdRef = useRef(0);
  const lastBurstAtRef = useRef(0);
  const burstTimersRef = useRef<Set<number>>(new Set());
  const pendingScrollResetRef = useRef(false);

  // Keep browser title synced after intro completes (or when skipped via session repeatMode)
  useEffect(() => {
    if (appPhase === "scrapbook") {
      document.title = INTRO_CONFIG.titles.afterReveal;
    }
  }, [appPhase]);

  const handleIntroRevealStart = useCallback(() => {
    setRevealStarted(true);
  }, []);

  const handleIntroComplete = useCallback(() => {
    setRevealStarted(true);
    markIntroPlayed();
  }, [markIntroPlayed]);

  const handleReplayEntryIntro = useCallback(() => {
    setOptionsOpen(false);
    setRevealStarted(false);
    replayIntro();
  }, [replayIntro]);

  const screenVariants = useMemo(
    () => createScreenVariants(animationIntensity, effectiveMotionEnabled),
    [animationIntensity, effectiveMotionEnabled]
  );

  // Sync audio controller with mute & configured background audio URL
  useEffect(() => {
    audioEngine.setMuted(isMuted);
  }, [isMuted]);

  useEffect(() => {
    audioEngine.setBackgroundUrl(config.bgMusic);
  }, [config.bgMusic]);

  // Sync story-based soundtrack transitions whenever the active screen changes
  useEffect(() => {
    if (appPhase !== "scrapbook") return;
    audioEngine.syncForScreen(progress.currentScreen);

    if (
      progress.currentScreen === 7 &&
      !gallerySoundtrackReactedRef.current &&
      audioEngine.getSnapshot().musicEnabled &&
      !audioEngine.getSnapshot().userMuted
    ) {
      gallerySoundtrackReactedRef.current = true;
      window.setTimeout(() => {
        triggerFlowerReaction("PHOTO_VIEWED", {
          text: "Some photographs deserve their own soundtrack.",
          mood: "emotional",
        });
      }, 1400);
    }
  }, [appPhase, progress.currentScreen, triggerFlowerReaction]);

  const handleMutedCompanionReaction = useCallback(() => {
    const now = Date.now();
    if (now - lastMuteReactionRef.current < 18000) return;
    lastMuteReactionRef.current = now;
    triggerFlowerReaction("FLOWER_TAPPED", {
      text: "Shhh... enjoying the silence too.",
      mood: "shy",
    });
  }, [triggerFlowerReaction]);

  useEffect(() => {
    const timers = burstTimersRef.current;
    return () => {
      audioEngine.destroy();
      timers.forEach((id) => window.clearTimeout(id));
      timers.clear();
    };
  }, []);

  // Preload only immediate upcoming real photos when entering photo-adjacent screens
  useEffect(() => {
    const candidates: string[] = [];
    if (progress.currentScreen === 2) {
      if (config.herPhoto?.src) candidates.push(config.herPhoto.src);
      if (config.mePhoto?.src) candidates.push(config.mePhoto.src);
    } else if (progress.currentScreen === 6) {
      config.photos.slice(0, 6).forEach((p) => {
        if (p.src) candidates.push(p.src);
      });
    } else if (progress.currentScreen === 8) {
      config.photoBoothStrip.slice(0, 4).forEach((p) => {
        if (p.src) candidates.push(p.src);
      });
    }

    candidates
      .filter((src) => src.trim() !== "" && !src.startsWith("PLACEHOLDER"))
      .forEach((src) => {
        const img = new Image();
        img.src = src;
      });
  }, [progress.currentScreen, config.herPhoto, config.mePhoto, config.photos, config.photoBoothStrip]);

  const spawnHeartBurst = useCallback(
    (x: number, y: number) => {
      if (!effectiveMotionEnabled) return;
      const now = performance.now();
      // Prevent excessive burst buildup on rapid multi-taps
      if (now - lastBurstAtRef.current < 110) return;
      lastBurstAtRef.current = now;

      const id = ++burstIdRef.current;
      setBursts((prev) => [...prev.slice(-4), { id, x, y }]);
      const timer = window.setTimeout(() => {
        burstTimersRef.current.delete(timer);
        setBursts((prev) => prev.filter((b) => b.id !== id));
      }, 640);
      burstTimersRef.current.add(timer);
    },
    [effectiveMotionEnabled]
  );

  const handleGlobalPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (appPhase === "intro") return;
    spawnHeartBurst(e.clientX, e.clientY);
  };

  const handleToggleMute = () => {
    setIsMuted(!isMuted);
  };

  const goToScreen = useCallback(
    (screen: number) => {
      const clamped = Math.max(0, Math.min(10, screen));
      if (clamped === progress.currentScreen) return;
      setNavDirection(clamped >= progress.currentScreen ? 1 : -1);
      pendingScrollResetRef.current = true;
      dismissResumeBanner();
      setScreen(clamped);
    },
    [dismissResumeBanner, progress.currentScreen, setScreen]
  );

  const handleScreenExitComplete = useCallback(() => {
    if (pendingScrollResetRef.current) {
      pendingScrollResetRef.current = false;
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, []);

  const handleVideoPlayChange = useCallback((playing: boolean) => {
    audioEngine.setPausedForVideo(playing);
  }, []);

  const renderScreen = () => {
    if (progress.currentScreen === 0 && config.enableFlowerGame) {
      return <PrologueBranchStage onEnterScrapbook={() => goToScreen(1)} />;
    }

    switch (progress.currentScreen) {
      case 1:
        return <Screen1Card onOpen={() => goToScreen(2)} />;
      case 2:
        return (
          <Screen2Envelope
            onBack={() => goToScreen(1)}
            onNext={() => goToScreen(3)}
          />
        );
      case 3:
        return (
          <Screen3Surprise
            onBack={() => goToScreen(2)}
            onNext={() => goToScreen(4)}
          />
        );
      case 4:
        return (
          <Screen4Question
            onBack={() => goToScreen(3)}
            onYes={(e) => {
              spawnHeartBurst(e.clientX, e.clientY);
              goToScreen(5);
            }}
          />
        );
      case 5:
        return (
          <Screen5Chibi
            onBack={() => goToScreen(4)}
            onNext={() => goToScreen(6)}
          />
        );
      case 6:
        return (
          <Screen6Treasures
            onBack={() => goToScreen(5)}
            onNext={() => goToScreen(7)}
          />
        );
      case 7:
        return (
          <Screen7Memories
            onBack={() => goToScreen(6)}
            onNext={() => goToScreen(8)}
          />
        );
      case 8:
        return (
          <Screen8Bouquet
            onBack={() => goToScreen(7)}
            onNext={() => goToScreen(9)}
          />
        );
      case 9:
        return (
          <Screen9Photobooth
            onBack={() => goToScreen(8)}
            onNext={() => goToScreen(10)}
          />
        );
      case 10:
      default:
        return (
          <Screen10Finale
            onBack={() => goToScreen(9)}
            onVideoPlayChange={handleVideoPlayChange}
            onReplay={(opts) => {
              setNavDirection(-1);
              pendingScrollResetRef.current = true;
              resetStory(opts);
            }}
          />
        );
    }
  };

  return (
    <MotionConfig reducedMotion={animationIntensity === "reduced" ? "always" : "user"}>
      <div
        onPointerDown={handleGlobalPointerDown}
        aria-hidden={appPhase === "intro" && !revealStarted ? true : undefined}
        className={`relative min-h-[100dvh] w-full bg-[#120508] text-[#f3e6e0] overflow-x-hidden ${
          appPhase === "intro" ? "pointer-events-none select-none" : ""
        }`}
      >
        <PetalsCanvas />

        {progress.currentScreen >= 1 && (
          <PersistentHud
            currentScreen={progress.currentScreen}
            totalScreens={10}
            isMuted={isMuted}
            onToggleMute={handleToggleMute}
            onJumpScreen={goToScreen}
            onOpenOptions={() => setOptionsOpen(true)}
            onMutedReaction={handleMutedCompanionReaction}
          />
        )}

        <WelcomeBackBanner />

        <main
          className="relative w-full min-h-[100dvh] transition-[opacity,transform] duration-700 ease-out"
          style={{
            opacity: revealStarted ? 1 : 0,
            transform: revealStarted ? "translateY(0px)" : "translateY(18px)",
          }}
        >
          <AnimatePresence
            mode="wait"
            custom={navDirection}
            onExitComplete={handleScreenExitComplete}
          >
            <motion.div
              key={progress.currentScreen}
              custom={navDirection}
              variants={screenVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="w-full min-h-[100dvh]"
            >
              {renderScreen()}
            </motion.div>
          </AnimatePresence>
        </main>

        <FlowerCompanion />

        <TapHeartsOverlay bursts={bursts} />

        <CreatorEditorModal
          isOpen={optionsOpen}
          onClose={() => setOptionsOpen(false)}
          onReplayEntryIntro={INTRO_CONFIG.replayEnabled ? handleReplayEntryIntro : undefined}
          onLockSite={() => {
            setOptionsOpen(false);
            onLockSite();
          }}
        />
      </div>

      {appPhase === "intro" && (
        <FlowerWallIntro
          isShortMode={isShortMode}
          onRevealStart={handleIntroRevealStart}
          onComplete={handleIntroComplete}
        />
      )}
    </MotionConfig>
  );
};

export default function App() {
  const [unlocked, setUnlocked] = useState<boolean>(() => isSessionUnlocked());

  const handleLockSite = useCallback(() => {
    setSessionUnlocked(false);
    setUnlocked(false);
  }, []);

  if (!unlocked) {
    return <PasswordGate onUnlock={() => setUnlocked(true)} />;
  }

  return (
    <ConfigProvider>
      <FlowerCompanionProvider>
        <ScrapbookStage onLockSite={handleLockSite} />
      </FlowerCompanionProvider>
    </ConfigProvider>
  );
}
