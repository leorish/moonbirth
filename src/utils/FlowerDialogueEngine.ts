import {
  BirthdayConfig,
  FlowerDialogueLine,
  FlowerEventType,
  FlowerMiniConversation,
  FlowerMood,
} from "../config/birthdayConfig";

export interface SelectedDialogueResult {
  id: string;
  text: string;
  mood: FlowerMood;
}

/**
 * Picks a contextual response for a website event while avoiding repeating recent IDs.
 */
export function pickContextualDialogue(
  event: FlowerEventType,
  config: BirthdayConfig,
  recentIds: string[],
  contextInfo?: { openedKeepsakesCount?: number; openedBudsCount?: number }
): SelectedDialogueResult {
  // Contextual milestone line when Prachi has discovered several keepsakes
  if (
    (event === "SECRET_FOUND" || event === "MEMORY_DISCOVERED") &&
    contextInfo?.openedKeepsakesCount &&
    contextInfo.openedKeepsakesCount >= 3 &&
    !recentIds.includes("milestone-keepsakes-3")
  ) {
    return {
      id: "milestone-keepsakes-3",
      text: "Look at you finding all the secrets! ✨",
      mood: "excited",
    };
  }

  const normalizedEvent: FlowerEventType =
    (event as string) === "LETTER_OPENED"
      ? "ENVELOPE_OPENED"
      : (event as string) === "PHOTO_OPENED"
      ? "PHOTO_VIEWED"
      : event;

  const pool: FlowerDialogueLine[] = config.flowerDialogue[normalizedEvent] || [];
  if (pool.length === 0) {
    return {
      id: `fallback-${normalizedEvent}`,
      text: "Happy 16th Birthday, Prachi! 🌸",
      mood: "happy",
    };
  }

  const fresh = pool.filter((item) => !recentIds.includes(item.id));
  const candidates = fresh.length > 0 ? fresh : pool;
  // Deterministic-friendly variety: rotate cleanly across non-recent candidates
  const chosen = candidates[Math.floor(Math.random() * candidates.length)];
  return chosen;
}

/**
 * Picks an optional interactive mini-conversation without repeating recent IDs.
 */
export function pickMiniConversation(
  config: BirthdayConfig,
  recentConvoIds: string[]
): FlowerMiniConversation {
  const pool = config.flowerMiniConversations;
  const fresh = pool.filter((c) => !recentConvoIds.includes(c.id));
  const candidates = fresh.length > 0 ? fresh : pool;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

/**
 * Handles repeated tap humor & Secret 1 ("Tickle the flower") responses.
 */
export function getTapReactionForCount(
  tapStreak: number,
  config: BirthdayConfig
): { id: string; text: string; mood: FlowerMood; isTickled: boolean } {
  if (tapStreak === 3) {
    return {
      id: "secret-tickle-3",
      text: config.flowerSecrets.tickleFirst,
      mood: "laughing",
      isTickled: true,
    };
  }
  if (tapStreak === 4) {
    return {
      id: "secret-tickle-4",
      text: config.flowerSecrets.tickleRepeat,
      mood: "shy",
      isTickled: true,
    };
  }
  if (tapStreak === 5) {
    return {
      id: "secret-tickle-5",
      text: "Okay madam, I'm a flower, not a doorbell. 😭",
      mood: "dramatic",
      isTickled: false,
    };
  }
  if (tapStreak >= 6) {
    return {
      id: `secret-tickle-rent-${tapStreak % 2}`,
      text:
        tapStreak % 2 === 0
          ? "One more tap and I'm charging rent."
          : config.flowerSecrets.tickleTooMuch,
      mood: "dramatic",
      isTickled: false,
    };
  }

  return {
    id: `tap-normal-${tapStreak}`,
    text: "Hey! That tickles! 🌸",
    mood: "happy",
    isTickled: false,
  };
}
