import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  FlowerEventType,
  FlowerMiniChoice,
  FlowerMiniConversation,
  FlowerMood,
} from "../config/birthdayConfig";
import { useBirthdayConfig } from "./ConfigContext";
import {
  getTapReactionForCount,
  pickContextualDialogue,
  pickMiniConversation,
} from "../utils/FlowerDialogueEngine";
import { audioEngine, triggerGentleHaptic } from "../utils/audioEngine";

const SESSION_HIDE_KEY = "prachi_flower_hidden_v1";

export interface ActiveFlowerBubble {
  id: string;
  text: string;
  mood: FlowerMood;
  source: "event" | "conversation" | "secret";
  conversation?: FlowerMiniConversation;
  replyText?: string;
  replySticker?: string;
  showComplimentMenu?: boolean;
  showLoveMeter?: boolean;
}

interface FlowerCompanionContextValue {
  mood: FlowerMood;
  isReacting: boolean;
  isSleeping: boolean;
  isHidden: boolean;
  bloomLevel: number; // 0..3+ (grows slightly with love / keepsakes)
  loveHeartsFilled: number; // 0..3
  flowerTapCount: number;
  hasWateredCompanion: boolean;
  hasComplimentedCompanion: boolean;
  activeBubble: ActiveFlowerBubble | null;
  pausedForMedia: boolean;
  setPausedForMedia: (paused: boolean) => void;
  triggerFlowerReaction: (
    event: FlowerEventType,
    override?: { text?: string; mood?: FlowerMood; force?: boolean }
  ) => void;
  tapFlower: () => void;
  dismissBubble: () => void;
  selectConversationChoice: (choice: FlowerMiniChoice) => void;
  openComplimentMenu: () => void;
  selectComplimentOption: (idx: number) => void;
  openLoveAction: () => void;
  fillLoveHeart: () => void;
  toggleHidden: () => void;
  setHidden: (hidden: boolean) => void;
}

const FlowerCompanionContext = createContext<FlowerCompanionContextValue | null>(
  null
);

export const FlowerCompanionProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { config, progress } = useBirthdayConfig();

  const [mood, setMood] = useState<FlowerMood>("idle");
  const [isReacting, setIsReacting] = useState(false);
  const [isSleeping, setIsSleeping] = useState(false);
  const [isHidden, setIsHiddenState] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(SESSION_HIDE_KEY) === "1";
    } catch {
      return false;
    }
  });

  const [flowerTapCount, setFlowerTapCount] = useState(0);
  const [loveHeartsFilled, setLoveHeartsFilled] = useState(0);
  const [hasWateredCompanion, setHasWateredCompanion] = useState(false);
  const [hasComplimentedCompanion, setHasComplimentedCompanion] = useState(false);
  const [activeBubble, setActiveBubble] = useState<ActiveFlowerBubble | null>(null);
  const [pausedForMedia, setPausedForMedia] = useState(false);

  const recentDialogueIdsRef = useRef<string[]>([]);
  const recentConvoIdsRef = useRef<string[]>([]);
  const lastNonEssentialAtRef = useRef<number>(0);
  const tapStreakRef = useRef<{ count: number; lastTapAt: number }>({
    count: 0,
    lastTapAt: 0,
  });

  const reactionTimerRef = useRef<number | null>(null);
  const bubbleTimerRef = useRef<number | null>(null);
  const sleepTimerRef = useRef<number | null>(null);

  const setHidden = useCallback((hidden: boolean) => {
    setIsHiddenState(hidden);
    if (hidden) setActiveBubble(null);
    try {
      if (hidden) {
        sessionStorage.setItem(SESSION_HIDE_KEY, "1");
      } else {
        sessionStorage.removeItem(SESSION_HIDE_KEY);
      }
    } catch {
      // Ignore storage error
    }
  }, []);

  const toggleHidden = useCallback(() => {
    setHidden(!isHidden);
  }, [isHidden, setHidden]);

  const scheduleReactionReset = useCallback((nextMood: FlowerMood, ms = 2400) => {
    if (reactionTimerRef.current !== null) {
      window.clearTimeout(reactionTimerRef.current);
    }
    setMood(nextMood);
    setIsReacting(true);
    setIsSleeping(false);

    reactionTimerRef.current = window.setTimeout(() => {
      setIsReacting(false);
      setMood("idle");
      reactionTimerRef.current = null;
    }, ms);
  }, []);

  const resetInactivitySleepTimer = useCallback(() => {
    if (sleepTimerRef.current !== null) {
      window.clearTimeout(sleepTimerRef.current);
    }
    sleepTimerRef.current = window.setTimeout(() => {
      setIsSleeping(true);
      setMood("sleeping");
      setIsReacting(false);
    }, 52000);
  }, []);

  useEffect(() => {
    resetInactivitySleepTimer();
    const onActivity = () => {
      setIsSleeping((was) => {
        if (was) setMood("idle");
        return false;
      });
      resetInactivitySleepTimer();
    };
    window.addEventListener("pointerdown", onActivity, { passive: true });
    window.addEventListener("keydown", onActivity);
    return () => {
      window.removeEventListener("pointerdown", onActivity);
      window.removeEventListener("keydown", onActivity);
      if (sleepTimerRef.current !== null) window.clearTimeout(sleepTimerRef.current);
      if (reactionTimerRef.current !== null) window.clearTimeout(reactionTimerRef.current);
      if (bubbleTimerRef.current !== null) window.clearTimeout(bubbleTimerRef.current);
    };
  }, [resetInactivitySleepTimer]);

  const pushBubble = useCallback((bubble: ActiveFlowerBubble, autoHideMs = 7500) => {
    if (bubbleTimerRef.current !== null) {
      window.clearTimeout(bubbleTimerRef.current);
      bubbleTimerRef.current = null;
    }
    setActiveBubble(bubble);
    if (autoHideMs > 0) {
      bubbleTimerRef.current = window.setTimeout(() => {
        setActiveBubble((curr) => (curr?.id === bubble.id ? null : curr));
        bubbleTimerRef.current = null;
      }, autoHideMs);
    }
  }, []);

  const dismissBubble = useCallback(() => {
    if (bubbleTimerRef.current !== null) {
      window.clearTimeout(bubbleTimerRef.current);
      bubbleTimerRef.current = null;
    }
    setActiveBubble(null);
  }, []);

  const triggerFlowerReaction = useCallback(
    (
      event: FlowerEventType,
      override?: { text?: string; mood?: FlowerMood; force?: boolean }
    ) => {
      if (!config.enableFlowerCompanion) return;
      if (event === "FLOWER_WATERED") setHasWateredCompanion(true);
      if (event === "FLOWER_COMPLIMENTED") setHasComplimentedCompanion(true);

      const essentialEvents: FlowerEventType[] = [
        "SECRET_FOUND",
        "CANDLES_BLOWN",
        "FINALE_STARTED",
        "GAME_COMPLETED",
        "WEBSITE_OPENED",
      ];
      const isEssential = essentialEvents.includes(event) || Boolean(override?.force);

      // Respect media playback & avoid spamming non-essential bubbles
      if (pausedForMedia && !override?.force) return;

      const now = Date.now();
      if (!isEssential && now - lastNonEssentialAtRef.current < 3400) {
        // Still animate subtle botanical reaction silently without interrupting reading
        const picked = pickContextualDialogue(
          event,
          config,
          recentDialogueIdsRef.current
        );
        scheduleReactionReset(override?.mood || picked.mood, 1900);
        return;
      }

      const selected = pickContextualDialogue(
        event,
        config,
        recentDialogueIdsRef.current,
        {
          openedKeepsakesCount: progress.openedKeepsakes.length,
          openedBudsCount: progress.openedBudIds.length,
        }
      );

      recentDialogueIdsRef.current = [
        ...recentDialogueIdsRef.current.slice(-10),
        selected.id,
      ];

      const nextMood = override?.mood || selected.mood;
      const nextText = override?.text || selected.text;

      lastNonEssentialAtRef.current = now;
      scheduleReactionReset(nextMood, 2600);

      if (!isHidden) {
        pushBubble(
          {
            id: `${event}-${now}`,
            text: nextText,
            mood: nextMood,
            source: event === "SECRET_FOUND" ? "secret" : "event",
          },
          7000
        );
      }
    },
    [
      config,
      isHidden,
      pausedForMedia,
      progress.openedBudIds.length,
      progress.openedKeepsakes.length,
      pushBubble,
      scheduleReactionReset,
    ]
  );

  const tapFlower = useCallback(() => {
    triggerGentleHaptic(10);
    audioEngine.playSparkleSound();
    setFlowerTapCount((c) => c + 1);

    const now = Date.now();
    const withinStreak = now - tapStreakRef.current.lastTapAt < 4500;
    const nextStreak = withinStreak ? tapStreakRef.current.count + 1 : 1;
    tapStreakRef.current = { count: nextStreak, lastTapAt: now };

    if (isSleeping) {
      setIsSleeping(false);
      scheduleReactionReset("surprised", 2200);
      pushBubble(
        {
          id: `wake-${now}`,
          text: "Oh! I was resting my petals... hi Prachi! 🌸",
          mood: "surprised",
          source: "event",
        },
        6500
      );
      return;
    }

    // Secret 1: 3+ taps triggers tickle / doorbell humor
    if (nextStreak >= 3) {
      const tapRes = getTapReactionForCount(nextStreak, config);
      scheduleReactionReset(tapRes.mood, 2500);
      pushBubble(
        {
          id: `${tapRes.id}-${now}`,
          text: tapRes.text,
          mood: tapRes.mood,
          source: "secret",
          showComplimentMenu: nextStreak % 4 === 0,
        },
        8500
      );
      return;
    }

    // Launch an interactive branching mini-conversation (no auto-dismiss while choosing!)
    const convo = pickMiniConversation(config, recentConvoIdsRef.current);
    recentConvoIdsRef.current = [...recentConvoIdsRef.current.slice(-12), convo.id];
    scheduleReactionReset(convo.mood, 2600);

    pushBubble(
      {
        id: `convo-${convo.id}-${now}`,
        text: convo.prompt,
        mood: convo.mood,
        source: "conversation",
        conversation: convo,
      },
      0 // Keep open until user picks a choice or closes
    );
  }, [config, isSleeping, pushBubble, scheduleReactionReset]);

  const selectConversationChoice = useCallback(
    (choice: FlowerMiniChoice) => {
      triggerGentleHaptic(8);
      audioEngine.playBloomSound();
      scheduleReactionReset(choice.mood, 2600);
      setActiveBubble((curr) =>
        curr
          ? {
              ...curr,
              text: choice.reply,
              mood: choice.mood,
              conversation: undefined,
              replyText: choice.unlockNote,
              replySticker: choice.sticker,
            }
          : null
      );
      if (bubbleTimerRef.current !== null) {
        window.clearTimeout(bubbleTimerRef.current);
      }
      bubbleTimerRef.current = window.setTimeout(() => {
        setActiveBubble(null);
      }, 7500);
    },
    [scheduleReactionReset]
  );

  const openComplimentMenu = useCallback(() => {
    triggerGentleHaptic(8);
    scheduleReactionReset("shy", 2200);
    pushBubble(
      {
        id: `compliment-menu-${Date.now()}`,
        text: "Wait... are you about to compliment me? 🌷",
        mood: "shy",
        source: "secret",
        showComplimentMenu: true,
      },
      0
    );
  }, [pushBubble, scheduleReactionReset]);

  const selectComplimentOption = useCallback(
    (idx: number) => {
      const opt = config.flowerCompliments[idx] || config.flowerCompliments[0];
      if (!opt) return;
      triggerGentleHaptic(12);
      audioEngine.playBloomSound();
      setHasComplimentedCompanion(true);
      scheduleReactionReset(opt.mood, 2800);
      pushBubble(
        {
          id: `compliment-reply-${Date.now()}`,
          text: opt.reply,
          mood: opt.mood,
          source: "secret",
        },
        7000
      );
    },
    [config.flowerCompliments, pushBubble, scheduleReactionReset]
  );

  const openLoveAction = useCallback(() => {
    triggerGentleHaptic(8);
    scheduleReactionReset("happy", 2200);
    pushBubble(
      {
        id: `love-menu-${Date.now()}`,
        text:
          loveHeartsFilled >= 3
            ? config.flowerSecrets.loveComplete
            : `Give Some Love (${loveHeartsFilled}/3 hearts)`,
        mood: "happy",
        source: "secret",
        showLoveMeter: loveHeartsFilled < 3,
      },
      0
    );
  }, [config.flowerSecrets.loveComplete, loveHeartsFilled, pushBubble, scheduleReactionReset]);

  const fillLoveHeart = useCallback(() => {
    triggerGentleHaptic(14);
    audioEngine.playBloomSound();
    const next = Math.min(3, loveHeartsFilled + 1);
    setLoveHeartsFilled(next);

    if (next >= 3) {
      scheduleReactionReset("excited", 3400);
      pushBubble(
        {
          id: `love-full-${Date.now()}`,
          text: config.flowerSecrets.loveComplete,
          mood: "excited",
          source: "secret",
          showLoveMeter: false,
        },
        9000
      );
    } else {
      scheduleReactionReset("happy", 2200);
      pushBubble(
        {
          id: `love-step-${Date.now()}`,
          text: `Aww! (${next}/3 hearts filled — tap again to see me fully bloom!)`,
          mood: "happy",
          source: "secret",
          showLoveMeter: true,
        },
        0
      );
    }
  }, [config.flowerSecrets.loveComplete, loveHeartsFilled, pushBubble, scheduleReactionReset]);

  const bloomLevel =
    Math.min(3, loveHeartsFilled) +
    (progress.openedKeepsakes.length >= 2 ? 1 : 0);

  return (
    <FlowerCompanionContext.Provider
      value={{
        mood,
        isReacting,
        isSleeping,
        isHidden,
        bloomLevel,
        loveHeartsFilled,
        flowerTapCount,
        hasWateredCompanion,
        hasComplimentedCompanion,
        activeBubble,
        pausedForMedia,
        setPausedForMedia,
        triggerFlowerReaction,
        tapFlower,
        dismissBubble,
        selectConversationChoice,
        openComplimentMenu,
        selectComplimentOption,
        openLoveAction,
        fillLoveHeart,
        toggleHidden,
        setHidden,
      }}
    >
      {children}
    </FlowerCompanionContext.Provider>
  );
};

export function useFlowerCompanion(): FlowerCompanionContextValue {
  const ctx = useContext(FlowerCompanionContext);
  if (!ctx) {
    throw new Error("useFlowerCompanion must be used inside FlowerCompanionProvider");
  }
  return ctx;
}
