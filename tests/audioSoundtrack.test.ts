import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  audioEngine,
  resolveStoryTrackForScreen,
  STORY_TRACKS,
} from "../src/utils/audioEngine.ts";

test("Both local MP3 audio assets exist in public/audio/ and match STORY_TRACKS URLs", () => {
  assert.equal(STORY_TRACKS.english.title, "Say Yes to Heaven");
  assert.equal(STORY_TRACKS.english.artist, "Lana Del Rey");
  assert.equal(STORY_TRACKS.english.src, "/audio/say-yes-to-heaven.mp3");

  assert.equal(STORY_TRACKS.hindi.title, "Raabta");
  assert.equal(STORY_TRACKS.hindi.artist, "Arijit Singh");
  assert.equal(STORY_TRACKS.hindi.src, "/audio/raabta.mp3");

  for (const track of Object.values(STORY_TRACKS)) {
    const diskPath = path.join(process.cwd(), "public", track.src.replace(/^\//, ""));
    assert.ok(fs.existsSync(diskPath), `Missing MP3 file: ${diskPath}`);
    assert.ok(fs.statSync(diskPath).size > 1_000_000, `MP3 file looks unexpectedly small: ${diskPath}`);
  }
});

test("Story soundtrack map assigns English (0-5, 8-10), letter ducking (2), and Raabta (6 Gramophone & 7 Memories)", () => {
  for (const screen of [0, 1, 3, 4, 5, 8, 9]) {
    const plan = resolveStoryTrackForScreen(screen, "english");
    assert.equal(plan.track, "english", `Screen ${screen} should use English`);
    assert.equal(plan.levelScale, 0.22);
  }

  // Screen 2 ducks gently while reading the love letter
  const letterPlan = resolveStoryTrackForScreen(2, "english");
  assert.equal(letterPlan.track, "english");
  assert.ok(letterPlan.levelScale <= 0.15);

  // Screen 6 preserves Raabta once opened in Gramophone, else stays English
  assert.equal(resolveStoryTrackForScreen(6, "english").track, "english");
  assert.equal(resolveStoryTrackForScreen(6, "hindi").track, "hindi");

  // Screen 7 always switches to Raabta in FOLLOW_STORY mode
  assert.equal(resolveStoryTrackForScreen(7, "english").track, "hindi");
  assert.equal(resolveStoryTrackForScreen(7, "hindi").track, "hindi");

  // Screen 8 returns cleanly to English after Screen 7
  assert.equal(resolveStoryTrackForScreen(8, "hindi").track, "english");

  // Screen 10 keeps gentle finale level
  const finalePlan = resolveStoryTrackForScreen(10, "english");
  assert.equal(finalePlan.track, "english");
  assert.ok(finalePlan.levelScale <= 0.16);
});

test("AudioController respects Enter Quietly and Mute states deterministically", () => {
  audioEngine.enterQuietly();
  let snap = audioEngine.getSnapshot();
  assert.equal(snap.hasChosenOpeningAudio, true);
  assert.equal(snap.musicEnabled, false);
  assert.equal(snap.selectedMusicMode, "QUIET");

  audioEngine.setMuted(true);
  snap = audioEngine.getSnapshot();
  assert.equal(snap.userMuted, true);

  audioEngine.setMuted(false);
  snap = audioEngine.getSnapshot();
  assert.equal(snap.userMuted, false);
});
