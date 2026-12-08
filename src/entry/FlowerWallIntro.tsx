// ============================================================================
// FLOWER WALL ENTRY OVERLAY COMPONENT
// ============================================================================
// Full-viewport fixed overlay rendering a single <canvas> driven by
// FlowerWallEngine. Unmounts cleanly once the curtain reveal completes.
// ============================================================================

import React, { useEffect, useRef, useState } from "react";
import { EngineMetrics, FlowerWallEngine } from "./flowerEngine";
import { INTRO_CONFIG, IntroConfig } from "./introConfig";

declare global {
  interface Window {
    __flowerWallMetrics?: EngineMetrics;
  }
}

export interface FlowerWallIntroProps {
  /** Called once the curtain reveal finishes and the overlay should unmount. */
  onComplete: () => void;
  /** Called the moment the curtain seam begins parting (so Screen 1 can gently rise in). */
  onRevealStart?: () => void;
  /** Play the shortened repeat-visit version (configured in introConfig.ts). */
  isShortMode?: boolean;
  /** Optional config override (defaults to INTRO_CONFIG). */
  config?: IntroConfig;
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export const FlowerWallIntro: React.FC<FlowerWallIntroProps> = ({
  onComplete,
  onRevealStart,
  isShortMode = false,
  config = INTRO_CONFIG,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<FlowerWallEngine | null>(null);
  const onCompleteRef = useRef(onComplete);
  const onRevealStartRef = useRef(onRevealStart);
  const [showSkip, setShowSkip] = useState(false);
  const [isRevealing, setIsRevealing] = useState(false);

  onCompleteRef.current = onComplete;
  onRevealStartRef.current = onRevealStart;

  const theme = config.themes[config.entryTheme];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    document.title = config.titles.duringIntro;

    const reducedMotion = prefersReducedMotion();
    const engine = new FlowerWallEngine({
      canvas,
      config,
      isShortMode,
      isReducedMotion: reducedMotion,
      callbacks: {
        onSkipAvailable: () => {
          if (config.skipEnabled && !reducedMotion) {
            setShowSkip(true);
          }
        },
        onRevealStart: () => {
          setIsRevealing(true);
          onRevealStartRef.current?.();
        },
        onComplete: () => {
          window.__flowerWallMetrics = engine.getMetrics();
          document.title = config.titles.afterReveal;
          onCompleteRef.current();
        },
      },
    });

    engineRef.current = engine;
    engine.start();

    let resizeRaf: number | null = null;
    const handleResize = () => {
      if (resizeRaf !== null) window.cancelAnimationFrame(resizeRaf);
      resizeRaf = window.requestAnimationFrame(() => {
        resizeRaf = null;
        engine.resize();
      });
    };

    const handleVisibilityChange = () => {
      engine.setPaused(document.hidden);
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("orientationchange", handleResize);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      if (resizeRaf !== null) window.cancelAnimationFrame(resizeRaf);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("orientationchange", handleResize);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      engine.destroy();
      engineRef.current = null;
    };
  }, [config, isShortMode]);

  const handleSkip = () => {
    setShowSkip(false);
    engineRef.current?.skipToReveal();
  };

  return (
    <div
      data-testid="flower-wall-intro"
      className={`fixed inset-0 z-[9999] overflow-hidden ${
        isRevealing ? "pointer-events-none" : "pointer-events-auto"
      }`}
      style={{
        width: "100vw",
        height: "100dvh",
        touchAction: "none",
      }}
    >
      {/* Offscreen live region for screen readers */}
      <span role="status" aria-live="polite" className="sr-only">
        {config.ariaAnnouncement}
      </span>

      {/* Single procedural canvas (transparent where destination-out seam opens) */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="block w-full h-full"
      />

      {/* Subtle, keyboard-accessible Skip button (appears after 1.2s) */}
      {config.skipEnabled && showSkip && !isRevealing && (
        <button
          type="button"
          onClick={handleSkip}
          className="pointer-events-auto fixed px-2.5 py-1.5 rounded-sm font-sans text-[11px] tracking-[0.14em] uppercase transition-opacity duration-300 opacity-50 hover:opacity-90 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b1a2b] focus-visible:ring-offset-2 cursor-pointer select-none"
          style={{
            color: theme.skipTextHex,
            bottom: "max(1rem, env(safe-area-inset-bottom))",
            right: "max(1.125rem, env(safe-area-inset-right))",
          }}
        >
          Skip
        </button>
      )}
    </div>
  );
};
