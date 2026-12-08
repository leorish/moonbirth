// ============================================================================
// SESSION MEMORY FOR FLOWER WALL INTRO
// ============================================================================
// Tracks whether the entry animation has already played in this browser tab
// session via sessionStorage (safely wrapped in try/catch for private modes).
// ============================================================================

import { useCallback, useState } from "react";
import { INTRO_CONFIG, RepeatVisitMode } from "./introConfig";

const INTRO_SESSION_KEY = "prachi_flower_wall_intro_played_v1";

function readSessionPlayed(): boolean {
  try {
    return window.sessionStorage.getItem(INTRO_SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

function writeSessionPlayed(played: boolean): void {
  try {
    if (played) {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, "1");
    } else {
      window.sessionStorage.removeItem(INTRO_SESSION_KEY);
    }
  } catch {
    // Ignore storage quota or sandbox errors
  }
}

export interface UseIntroPlayedResult {
  /** Whether the intro had already played earlier in this session on mount. */
  hasPlayedThisSession: boolean;
  /** Whether the intro overlay should currently be mounted. */
  shouldShowIntro: boolean;
  /** Whether this run should use the shortened repeat-visit timing. */
  isShortMode: boolean;
  /** Mark the intro finished and store the session flag. */
  markIntroPlayed: () => void;
  /** Trigger a full replay of the Flower Wall intro (e.g. from settings). */
  replayIntro: () => void;
}

export function useIntroPlayed(
  repeatMode: RepeatVisitMode = INTRO_CONFIG.repeatMode
): UseIntroPlayedResult {
  const [hasPlayedThisSession, setHasPlayedThisSession] = useState<boolean>(() =>
    readSessionPlayed()
  );

  const [shouldShowIntro, setShouldShowIntro] = useState<boolean>(() => {
    const played = readSessionPlayed();
    if (played && repeatMode === "skip") {
      return false;
    }
    return true;
  });

  const [isShortMode, setIsShortMode] = useState<boolean>(() => {
    const played = readSessionPlayed();
    return played && repeatMode === "short";
  });

  const markIntroPlayed = useCallback(() => {
    writeSessionPlayed(true);
    setHasPlayedThisSession(true);
    setShouldShowIntro(false);
  }, []);

  const replayIntro = useCallback(() => {
    // Explicit replay always plays the full animation
    setIsShortMode(false);
    setShouldShowIntro(true);
  }, []);

  return {
    hasPlayedThisSession,
    shouldShowIntro,
    isShortMode,
    markIntroPlayed,
    replayIntro,
  };
}
