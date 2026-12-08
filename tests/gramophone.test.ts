import test from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_CONFIG, validateAndMergeConfig } from "../src/config/birthdayConfig.ts";

test("DEFAULT_CONFIG.gramophoneMusic is configured exclusively for Him & I (SA7AIQw-7Ms)", () => {
  const gm = DEFAULT_CONFIG.gramophoneMusic;
  assert.equal(gm.songTitle, "Him & I");
  assert.equal(gm.songArtist, "G-Eazy & Halsey");
  assert.equal(gm.youtubeVideoId, "SA7AIQw-7Ms");
  assert.equal(gm.youtubeUrl, "https://www.youtube.com/watch?v=SA7AIQw-7Ms");
  assert.equal(gm.primaryButtonText, "Play Our Song ♡");
  assert.equal(
    gm.personalNote,
    "Some songs aren't just songs. They remind you of someone special. And this one reminds me of us. 🤍"
  );
  assert.equal(gm.personalNoteSubline, "One song. A thousand little feelings.");
  assert.equal(gm.whyThisSongLabel, "Why this song?");
  assert.equal(
    gm.whyThisSongMessage,
    "Because some people make even ordinary songs feel like memories. And somehow, you do that to every little thing."
  );
  assert.equal(gm.enableVinylAnimation, true);
  assert.equal(gm.enableFlowerReaction, true);
  assert.equal(gm.enableSongNote, true);
});

test("validateAndMergeConfig preserves gramophoneMusic edits and blocks unsafe youtubeUrl schemes", () => {
  const res = validateAndMergeConfig({
    ...DEFAULT_CONFIG,
    gramophoneMusic: {
      ...DEFAULT_CONFIG.gramophoneMusic,
      personalNote: "Updated custom note",
      youtubeUrl: "javascript:alert(1)",
    },
  });
  assert.equal(res.valid, true);
  assert.equal(res.config?.gramophoneMusic.personalNote, "Updated custom note");
  assert.equal(
    res.config?.gramophoneMusic.youtubeUrl,
    "https://www.youtube.com/watch?v=SA7AIQw-7Ms"
  );
});
