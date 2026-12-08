import test from "node:test";
import assert from "node:assert/strict";
import { calculateBirthdayCountdown } from "../src/utils/countdown.ts";
import {
  DEFAULT_CONFIG,
  FlowerEventType,
  validateAndMergeConfig,
} from "../src/config/birthdayConfig.ts";
import {
  getTapReactionForCount,
  pickContextualDialogue,
  pickMiniConversation,
} from "../src/utils/FlowerDialogueEngine.ts";

test("Countdown calculates remaining days accurately in Asia/Kolkata", () => {
  // 2026-12-07T18:30:00Z === 2026-12-08 00:00:00 IST (exactly 1 day before Dec 9 IST)
  const res = calculateBirthdayCountdown(
    "2026-12-09T00:00:00",
    "Asia/Kolkata",
    new Date("2026-12-07T18:30:00.000Z")
  );
  assert.equal(res.status, "upcoming");
  assert.equal(res.days, 1);
  assert.equal(res.hours, 0);
  assert.equal(res.minutes, 0);
  assert.equal(res.seconds, 0);
});

test("Countdown switches to 'today' on Dec 9 IST even when UTC is still Dec 8", () => {
  // 2026-12-08T19:00:00Z === 2026-12-09 00:30:00 IST
  const res = calculateBirthdayCountdown(
    "2026-12-09T00:00:00",
    "Asia/Kolkata",
    new Date("2026-12-08T19:00:00.000Z")
  );
  assert.equal(res.status, "today");
});

test("Countdown switches to 'passed' after Dec 9 IST", () => {
  const res = calculateBirthdayCountdown(
    "2026-12-09T00:00:00",
    "Asia/Kolkata",
    new Date("2026-12-10T01:00:00.000Z")
  );
  assert.equal(res.status, "passed");
});

test("DEFAULT_CONFIG contains locked personalization, 16 buds, mini-convos, and two truths rounds", () => {
  assert.equal(DEFAULT_CONFIG.girlName, "Prachi");
  assert.equal(DEFAULT_CONFIG.yourName, "low budget eiffel tower");
  assert.equal(DEFAULT_CONFIG.birthdayTimezone, "Asia/Kolkata");
  assert.equal(DEFAULT_CONFIG.reasons16.length, 16);
  assert.equal(DEFAULT_CONFIG.bouquetMessages.length, 8);
  assert.equal(DEFAULT_CONFIG.photoBoothStrip.length, 4);
  assert.ok(DEFAULT_CONFIG.photos.length >= 8);

  // Flower companion & 16-bud branch completeness
  assert.equal(DEFAULT_CONFIG.flowerBloomMessages.length, 16);
  assert.ok(DEFAULT_CONFIG.flowerMiniConversations.length >= 16);
  assert.ok(DEFAULT_CONFIG.flowerCompliments.length >= 3);
  assert.ok(DEFAULT_CONFIG.twoTruthsRounds.length >= 3);

  const requiredEvents: FlowerEventType[] = [
    "WEBSITE_OPENED",
    "FLOWER_TAPPED",
    "FLOWER_WATERED",
    "FLOWER_COMPLIMENTED",
    "ENVELOPE_OPENED",
    "LOCKET_OPENED",
    "PHOTO_VIEWED",
    "SECRET_FOUND",
    "MEMORY_DISCOVERED",
    "JAR_NOTE_OPENED",
    "GAME_COMPLETED",
    "BOUQUET_COMPLETED",
    "SCRATCH_CARD_REVEALED",
    "PHOTO_BOOTH_OPENED",
    "BIRTHDAY_CAKE_OPENED",
    "CANDLES_BLOWN",
    "FINALE_STARTED",
  ];
  for (const ev of requiredEvents) {
    assert.ok(
      Array.isArray(DEFAULT_CONFIG.flowerDialogue[ev]) &&
        DEFAULT_CONFIG.flowerDialogue[ev].length >= 3,
      `Expected >= 3 dialogue lines for event ${ev}`
    );
  }
});

test("FlowerDialogueEngine avoids repeating recent IDs and handles keepsake milestones", () => {
  const pool = DEFAULT_CONFIG.flowerDialogue.PHOTO_VIEWED;
  const recentIds = pool.slice(0, pool.length - 1).map((d) => d.id);
  const picked = pickContextualDialogue("PHOTO_VIEWED", DEFAULT_CONFIG, recentIds);
  assert.equal(picked.id, pool[pool.length - 1].id);

  const milestone = pickContextualDialogue(
    "SECRET_FOUND",
    DEFAULT_CONFIG,
    [],
    { openedKeepsakesCount: 3 }
  );
  assert.equal(milestone.id, "milestone-keepsakes-3");
  assert.equal(milestone.mood, "excited");

  const convoPool = DEFAULT_CONFIG.flowerMiniConversations;
  const recentConvos = convoPool.slice(0, convoPool.length - 1).map((c) => c.id);
  const pickedConvo = pickMiniConversation(DEFAULT_CONFIG, recentConvos);
  assert.equal(pickedConvo.id, convoPool[convoPool.length - 1].id);

  // Verify Phase 8 event aliases map cleanly to their configured dialogue pools
  const letterAlias = pickContextualDialogue("LETTER_OPENED" as FlowerEventType, DEFAULT_CONFIG, []);
  assert.ok(
    DEFAULT_CONFIG.flowerDialogue.ENVELOPE_OPENED.some((line) => line.id === letterAlias.id),
    "Expected LETTER_OPENED alias to resolve to ENVELOPE_OPENED pool"
  );
  const photoAlias = pickContextualDialogue("PHOTO_OPENED" as FlowerEventType, DEFAULT_CONFIG, []);
  assert.ok(
    DEFAULT_CONFIG.flowerDialogue.PHOTO_VIEWED.some((line) => line.id === photoAlias.id),
    "Expected PHOTO_OPENED alias to resolve to PHOTO_VIEWED pool"
  );
});

test("FlowerDialogueEngine handles repeated tap tickle streak (Secret 1)", () => {
  const tap3 = getTapReactionForCount(3, DEFAULT_CONFIG);
  assert.equal(tap3.isTickled, true);
  assert.equal(tap3.mood, "laughing");
  assert.match(tap3.text, /ticklish/i);

  const tap4 = getTapReactionForCount(4, DEFAULT_CONFIG);
  assert.equal(tap4.isTickled, true);
  assert.equal(tap4.mood, "shy");

  const tap5 = getTapReactionForCount(5, DEFAULT_CONFIG);
  assert.equal(tap5.mood, "dramatic");
  assert.match(tap5.text, /doorbell/i);

  const tap6 = getTapReactionForCount(6, DEFAULT_CONFIG);
  assert.equal(tap6.mood, "dramatic");
  assert.match(tap6.text, /rent/i);
});

test("validateAndMergeConfig rejects malformed payloads, unsafe URLs, and merges new fields safely", () => {
  assert.equal(validateAndMergeConfig(null).valid, false);
  assert.equal(validateAndMergeConfig(["bad"]).valid, false);

  const sanitized = validateAndMergeConfig({
    girlName: "Prachi",
    bgMusic: "javascript:alert(1)",
    photos: [{ src: "javascript:evil()", caption: "Test caption" }],
    enableFlowerCompanion: false,
    flowerSecrets: { tickleFirst: "Hehe custom tickle!" },
  });

  assert.equal(sanitized.valid, true);
  assert.equal(sanitized.config?.bgMusic, DEFAULT_CONFIG.bgMusic);
  assert.equal(sanitized.config?.photos[0].src, DEFAULT_CONFIG.photos[0].src);
  assert.equal(sanitized.config?.photos[0].caption, "Test caption");
  assert.equal(sanitized.config?.enableFlowerCompanion, false);
  assert.equal(sanitized.config?.flowerSecrets.tickleFirst, "Hehe custom tickle!");
  assert.equal(
    sanitized.config?.flowerSecrets.butterflyHint,
    DEFAULT_CONFIG.flowerSecrets.butterflyHint
  );
  assert.equal(sanitized.config?.flowerBloomMessages.length, 16);
});
