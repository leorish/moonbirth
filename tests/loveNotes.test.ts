import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  ARTWORK_REFERENCE_CARDS,
  getBirthdayShayariDateLabel,
  getQuoteDisplayText,
  ORIGINAL_QUOTES_10,
  PERSONAL_PHOTOS,
  REFERENCE_IMAGE_MESSAGES,
  resolvePhotoSrc,
  THINGS_I_NEVER_FINISH_SAYING,
} from "../src/config/loveNotesData.ts";
import { DEFAULT_CONFIG, validateAndMergeConfig } from "../src/config/birthdayConfig.ts";
import { verifyAccessPassword } from "../src/components/PasswordGate.tsx";

test("All 10 original quotes, 3 reference messages, and 12 unfinished sayings are preserved", () => {
  assert.equal(ORIGINAL_QUOTES_10.length, 10);
  assert.equal(REFERENCE_IMAGE_MESSAGES.length, 3);
  assert.equal(THINGS_I_NEVER_FINISH_SAYING.length, 12);

  // Verify Hindi Devanagari quotes 4 & 5 contain intact Devanagari characters
  assert.match(ORIGINAL_QUOTES_10[3].originalText, /जानलेवा तो उसकी आँखें हैं।/);
  assert.match(ORIGINAL_QUOTES_10[4].originalText, /मेरी नज़र से चाँद तेरा टुकड़ा लगेगा।/);
  assert.equal(ORIGINAL_QUOTES_10[3].language, "hindi");
  assert.equal(ORIGINAL_QUOTES_10[4].language, "hindi");
});

test("Date-aware label for Birthday Shayari activates on Dec 9 IST without modifying originalText", () => {
  // Dec 8, 2026 15:00 IST (09:30 UTC) -> no extra badge needed
  const dec8 = getBirthdayShayariDateLabel(new Date("2026-12-08T09:30:00.000Z"));
  assert.equal(dec8, null);

  // Dec 9, 2026 01:00 IST (Dec 8 19:30 UTC) -> shows Dec 9 badge
  const dec9 = getBirthdayShayariDateLabel(new Date("2026-12-08T19:30:00.000Z"));
  assert.ok(dec9 && dec9.includes("Happy Birthday Today"));

  // Original poem text remains untouched
  assert.ok(ORIGINAL_QUOTES_10[0].originalText.startsWith("Kal mohtarma ka janamdin hai"));
});

test("All 23 personal photos, locket photos, booth strip, and 4 artwork cards exist on disk and are kept separate", () => {
  assert.equal(PERSONAL_PHOTOS.length, 23);
  assert.equal(ARTWORK_REFERENCE_CARDS.length, 4);

  const personalSrcs = new Set(PERSONAL_PHOTOS.map((p) => p.src));
  for (const art of ARTWORK_REFERENCE_CARDS) {
    assert.ok(!personalSrcs.has(art.src), `Reference artwork ${art.filename} must not be in personal gallery`);
  }

  const allConfiguredSrcs = [
    ...PERSONAL_PHOTOS.map((p) => p.src),
    ...ARTWORK_REFERENCE_CARDS.map((a) => a.src),
    DEFAULT_CONFIG.herPhoto.src,
    DEFAULT_CONFIG.mePhoto.src,
    ...DEFAULT_CONFIG.photoBoothStrip.map((b) => b.src),
  ];

  for (const src of allConfiguredSrcs) {
    const filePath = path.join(process.cwd(), "public", src.replace(/^\//, ""));
    assert.ok(fs.existsSync(filePath), `Missing image asset on disk: ${filePath}`);
    assert.ok(fs.statSync(filePath).size > 1000, `Image asset appears empty: ${filePath}`);
  }

  // Safely encodes spaces and narrow no-break spaces
  const encoded = resolvePhotoSrc("/photos/Two-Panel Close-Up Eye Portrait   copy.webp");
  assert.ok(encoded.includes("%20"));
  assert.equal(resolvePhotoSrc("data:image/png;base64,abc"), "data:image/png;base64,abc");
});

test("Edited quote variants never overwrite originalText and survive config validation", () => {
  const sample = {
    originalText: "Original line",
    editedText: "Custom edited line",
  };
  assert.equal(getQuoteDisplayText(sample), "Custom edited line");

  const merged = validateAndMergeConfig({
    ...DEFAULT_CONFIG,
    originalQuotes: [
      { ...DEFAULT_CONFIG.originalQuotes[0], editedText: "Edited shayari variant" },
      ...DEFAULT_CONFIG.originalQuotes.slice(1),
    ],
  });
  assert.equal(merged.valid, true);
  assert.equal(merged.config?.originalQuotes[0].editedText, "Edited shayari variant");
  assert.ok(
    merged.config?.originalQuotes[0].originalText.startsWith("Kal mohtarma ka janamdin hai")
  );
});

test("PasswordGate accepts 'mymoon' (trimmed/case-insensitive) and rejects wrong passwords", () => {
  assert.equal(verifyAccessPassword("mymoon"), true);
  assert.equal(verifyAccessPassword("  MyMoon  "), true);
  assert.equal(verifyAccessPassword("MYMOON"), true);
  assert.equal(verifyAccessPassword("my moon"), false);
  assert.equal(verifyAccessPassword("wrong"), false);
  assert.equal(verifyAccessPassword(""), false);
});
