import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  BirthdayConfig,
  DEFAULT_CONFIG,
  validateAndMergeConfig,
} from "../config/birthdayConfig";

export type AnimationIntensity = "full" | "gentle" | "reduced";

export interface StoryProgress {
  currentScreen: number; // 0 = Cherry-Blossom Prologue, 1..10 = Scrapbook Screens
  introCompleted: boolean;
  openedBudIds: number[];
  bloomGameActions: string[]; // "water" | "compliment" | "tickle"
  openedKeepsakes: string[];
  readJarNotes: number[];
  unlockedSecrets: string[];
  twoTruthsCompleted: number[];
  butterflyDiscovered: boolean;
  finaleCompleted: boolean;
}

const STORAGE_CONFIG_KEY = "prachi_16th_custom_config_v1";
const STORAGE_PROGRESS_KEY = "prachi_16th_progress_v1";
const STORAGE_PREFS_KEY = "prachi_16th_prefs_v1";

const DEFAULT_PROGRESS: StoryProgress = {
  currentScreen: 0,
  introCompleted: false,
  openedBudIds: [],
  bloomGameActions: [],
  openedKeepsakes: [],
  readJarNotes: [],
  unlockedSecrets: [],
  twoTruthsCompleted: [],
  butterflyDiscovered: false,
  finaleCompleted: false,
};

interface ConfigContextValue {
  config: BirthdayConfig;
  hasLocalEdits: boolean;
  updateConfig: (next: BirthdayConfig) => void;
  resetConfigToDefault: () => void;
  progress: StoryProgress;
  showResumeBanner: boolean;
  dismissResumeBanner: () => void;
  setScreen: (screen: number) => void;
  markIntroCompleted: () => void;
  markBudOpened: (index: number) => void;
  markBloomGameAction: (action: string) => void;
  markKeepsakeOpened: (key: string) => void;
  markJarNoteRead: (index: number) => void;
  markSecretUnlocked: (key: string) => void;
  markTwoTruthsCompleted: (roundIdx: number) => void;
  markButterflyDiscovered: () => void;
  markFinaleCompleted: () => void;
  resetStory: (options: { resetKeepsakes: boolean; resetIntro?: boolean }) => void;
  isMuted: boolean;
  setIsMuted: (muted: boolean) => void;
  animationIntensity: AnimationIntensity;
  setAnimationIntensity: (mode: AnimationIntensity) => void;
  cuteExpressionsEnabled: boolean;
  setCuteExpressionsEnabled: (enabled: boolean) => void;
  effectiveMotionEnabled: boolean;
}

const ConfigContext = createContext<ConfigContextValue | null>(null);

export const ConfigProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [config, setConfig] = useState<BirthdayConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CONFIG_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        const res = validateAndMergeConfig(parsed);
        if (res.valid && res.config) return res.config;
      }
    } catch {
      // Ignore corrupted local overrides
    }
    return DEFAULT_CONFIG;
  });

  const [hasLocalEdits, setHasLocalEdits] = useState<boolean>(() => {
    try {
      return Boolean(localStorage.getItem(STORAGE_CONFIG_KEY));
    } catch {
      return false;
    }
  });

  const [initialHadSavedProgress] = useState<boolean>(() => {
    if (!DEFAULT_CONFIG.enableProgressSaving) return false;
    try {
      const saved = localStorage.getItem(STORAGE_PROGRESS_KEY);
      if (!saved) return false;
      const p = JSON.parse(saved) as Partial<StoryProgress>;
      return Boolean(
        (typeof p.currentScreen === "number" && p.currentScreen >= 1) ||
          p.introCompleted ||
          (Array.isArray(p.openedBudIds) && p.openedBudIds.length > 0) ||
          (Array.isArray(p.openedKeepsakes) && p.openedKeepsakes.length > 0) ||
          (Array.isArray(p.readJarNotes) && p.readJarNotes.length > 0)
      );
    } catch {
      return false;
    }
  });

  const [showResumeBanner, setShowResumeBanner] = useState<boolean>(initialHadSavedProgress);

  const [progress, setProgress] = useState<StoryProgress>(() => {
    const startScreen = config.enableFlowerGame ? 0 : 1;
    if (!DEFAULT_CONFIG.enableProgressSaving) {
      return { ...DEFAULT_PROGRESS, currentScreen: startScreen };
    }
    try {
      const saved = localStorage.getItem(STORAGE_PROGRESS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<StoryProgress>;
        return {
          currentScreen:
            typeof parsed.currentScreen === "number"
              ? Math.max(0, Math.min(10, parsed.currentScreen))
              : startScreen,
          introCompleted: Boolean(parsed.introCompleted),
          openedBudIds: Array.isArray(parsed.openedBudIds)
            ? parsed.openedBudIds.filter((x): x is number => typeof x === "number")
            : [],
          bloomGameActions: Array.isArray(parsed.bloomGameActions)
            ? parsed.bloomGameActions.filter((x): x is string => typeof x === "string")
            : [],
          openedKeepsakes: Array.isArray(parsed.openedKeepsakes)
            ? parsed.openedKeepsakes.filter((x): x is string => typeof x === "string")
            : [],
          readJarNotes: Array.isArray(parsed.readJarNotes)
            ? parsed.readJarNotes.filter((x): x is number => typeof x === "number")
            : [],
          unlockedSecrets: Array.isArray(parsed.unlockedSecrets)
            ? parsed.unlockedSecrets.filter((x): x is string => typeof x === "string")
            : [],
          twoTruthsCompleted: Array.isArray(parsed.twoTruthsCompleted)
            ? parsed.twoTruthsCompleted.filter((x): x is number => typeof x === "number")
            : [],
          butterflyDiscovered: Boolean(parsed.butterflyDiscovered),
          finaleCompleted: Boolean(parsed.finaleCompleted),
        };
      }
    } catch {
      // Fallback safely
    }
    return { ...DEFAULT_PROGRESS, currentScreen: startScreen };
  });

  const [isMuted, setIsMutedState] = useState<boolean>(() => {
    try {
      const prefs = localStorage.getItem(STORAGE_PREFS_KEY);
      if (prefs) {
        return Boolean(JSON.parse(prefs).isMuted);
      }
    } catch {
      // Ignore
    }
    return false;
  });

  const [cuteExpressionsEnabled, setCuteExpressionsEnabledState] = useState<boolean>(() => {
    try {
      const prefs = localStorage.getItem(STORAGE_PREFS_KEY);
      if (prefs && typeof JSON.parse(prefs).cuteExpressionsEnabled === "boolean") {
        return Boolean(JSON.parse(prefs).cuteExpressionsEnabled);
      }
    } catch {
      // Ignore
    }
    return DEFAULT_CONFIG.enableCuteExpressions;
  });

  const [animationIntensity, setAnimationIntensityState] = useState<AnimationIntensity>(() => {
    try {
      if (
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        return "reduced";
      }
      const prefs = localStorage.getItem(STORAGE_PREFS_KEY);
      if (prefs) {
        const mode = JSON.parse(prefs).animationIntensity;
        if (mode === "full" || mode === "gentle" || mode === "reduced") return mode;
      }
    } catch {
      // Ignore
    }
    return "full";
  });

  useEffect(() => {
    if (!config.enableProgressSaving) return;
    try {
      localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(progress));
    } catch {
      // Ignore quota errors
    }
  }, [progress, config.enableProgressSaving]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_PREFS_KEY,
        JSON.stringify({ isMuted, animationIntensity, cuteExpressionsEnabled })
      );
    } catch {
      // Ignore
    }
  }, [isMuted, animationIntensity, cuteExpressionsEnabled]);

  const updateConfig = useCallback((next: BirthdayConfig) => {
    setConfig(next);
    setHasLocalEdits(true);
    try {
      localStorage.setItem(STORAGE_CONFIG_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  }, []);

  const resetConfigToDefault = useCallback(() => {
    setConfig(DEFAULT_CONFIG);
    setHasLocalEdits(false);
    try {
      localStorage.removeItem(STORAGE_CONFIG_KEY);
    } catch {
      // Ignore
    }
  }, []);

  const dismissResumeBanner = useCallback(() => {
    setShowResumeBanner(false);
  }, []);

  const setScreen = useCallback((screen: number) => {
    const clamped = Math.max(0, Math.min(10, screen));
    setProgress((prev) => ({
      ...prev,
      currentScreen: clamped,
      introCompleted: clamped >= 1 ? true : prev.introCompleted,
    }));
  }, []);

  const markIntroCompleted = useCallback(() => {
    setProgress((prev) => ({ ...prev, introCompleted: true }));
  }, []);

  const markBudOpened = useCallback((index: number) => {
    setProgress((prev) =>
      prev.openedBudIds.includes(index)
        ? prev
        : { ...prev, openedBudIds: [...prev.openedBudIds, index] }
    );
  }, []);

  const markBloomGameAction = useCallback((action: string) => {
    setProgress((prev) =>
      prev.bloomGameActions.includes(action)
        ? prev
        : { ...prev, bloomGameActions: [...prev.bloomGameActions, action] }
    );
  }, []);

  const markKeepsakeOpened = useCallback((key: string) => {
    setProgress((prev) =>
      prev.openedKeepsakes.includes(key)
        ? prev
        : { ...prev, openedKeepsakes: [...prev.openedKeepsakes, key] }
    );
  }, []);

  const markJarNoteRead = useCallback((index: number) => {
    setProgress((prev) =>
      prev.readJarNotes.includes(index)
        ? prev
        : { ...prev, readJarNotes: [...prev.readJarNotes, index] }
    );
  }, []);

  const markSecretUnlocked = useCallback((key: string) => {
    setProgress((prev) =>
      prev.unlockedSecrets.includes(key)
        ? prev
        : { ...prev, unlockedSecrets: [...prev.unlockedSecrets, key] }
    );
  }, []);

  const markTwoTruthsCompleted = useCallback((roundIdx: number) => {
    setProgress((prev) =>
      prev.twoTruthsCompleted.includes(roundIdx)
        ? prev
        : { ...prev, twoTruthsCompleted: [...prev.twoTruthsCompleted, roundIdx] }
    );
  }, []);

  const markButterflyDiscovered = useCallback(() => {
    setProgress((prev) => ({ ...prev, butterflyDiscovered: true }));
  }, []);

  const markFinaleCompleted = useCallback(() => {
    setProgress((prev) => ({ ...prev, finaleCompleted: true }));
  }, []);

  const resetStory = useCallback(
    ({ resetKeepsakes, resetIntro = false }: { resetKeepsakes: boolean; resetIntro?: boolean }) => {
      const targetScreen = resetIntro && config.enableFlowerGame ? 0 : 1;
      setShowResumeBanner(false);
      setProgress((prev) =>
        resetKeepsakes
          ? {
              ...DEFAULT_PROGRESS,
              currentScreen: targetScreen,
              introCompleted: !resetIntro,
            }
          : {
              ...prev,
              currentScreen: targetScreen,
              introCompleted: resetIntro ? false : prev.introCompleted,
            }
      );
    },
    [config.enableFlowerGame]
  );

  const motionEnabled =
    config.enableMotionEffects && animationIntensity !== "reduced";

  return (
    <ConfigContext.Provider
      value={{
        config,
        hasLocalEdits,
        updateConfig,
        resetConfigToDefault,
        progress,
        showResumeBanner,
        dismissResumeBanner,
        setScreen,
        markIntroCompleted,
        markBudOpened,
        markBloomGameAction,
        markKeepsakeOpened,
        markJarNoteRead,
        markSecretUnlocked,
        markTwoTruthsCompleted,
        markButterflyDiscovered,
        markFinaleCompleted,
        resetStory,
        isMuted,
        setIsMuted: setIsMutedState,
        animationIntensity,
        setAnimationIntensity: setAnimationIntensityState,
        cuteExpressionsEnabled,
        setCuteExpressionsEnabled: setCuteExpressionsEnabledState,
        effectiveMotionEnabled: motionEnabled,
      }}
    >
      {children}
    </ConfigContext.Provider>
  );
};

export function useBirthdayConfig(): ConfigContextValue {
  const ctx = useContext(ConfigContext);
  if (!ctx) {
    throw new Error("useBirthdayConfig must be used inside ConfigProvider");
  }
  return ctx;
}
