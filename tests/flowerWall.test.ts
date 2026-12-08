import test from "node:test";
import assert from "node:assert/strict";
import { INTRO_CONFIG } from "../src/entry/introConfig.ts";
import { createSeededRng } from "../src/entry/spritePainter.ts";

test("INTRO_CONFIG has faithful default timings, origin, seam, and titles", () => {
  assert.equal(INTRO_CONFIG.entryTheme, "light-faithful");
  assert.equal(INTRO_CONFIG.flowerCount.desktop, 600);
  assert.equal(INTRO_CONFIG.flowerCount.mobile, 350);
  assert.equal(INTRO_CONFIG.originX, 0.5);
  assert.equal(INTRO_CONFIG.originY, 0.62);
  assert.equal(INTRO_CONFIG.seamX, 0.27);
  assert.equal(INTRO_CONFIG.seamFeatherPx, 24);
  assert.equal(INTRO_CONFIG.spiralRotationDegPerSec, 5);
  assert.equal(INTRO_CONFIG.zoomEnd, 1.15);
  assert.equal(INTRO_CONFIG.timings.heartPopEnd, 0.4);
  assert.equal(INTRO_CONFIG.timings.growEnd, 4.5);
  assert.equal(INTRO_CONFIG.timings.holdEnd, 5.8);
  assert.equal(INTRO_CONFIG.timings.revealEnd, 8.3);
  assert.equal(INTRO_CONFIG.timings.flowerEntranceDuration, 0.7);
  assert.equal(INTRO_CONFIG.timings.skipAppearDelay, 1.2);
  assert.equal(INTRO_CONFIG.timings.shortDuration, 2.5);
  assert.equal(INTRO_CONFIG.timings.reducedMotionDuration, 0.8);
  assert.equal(INTRO_CONFIG.titles.duringIntro, "A Little Something For You");
  assert.equal(INTRO_CONFIG.titles.afterReveal, "Happy Birthday, Prachi");
});

test("Both light-faithful and dark theme palettes are populated with positive weights", () => {
  const light = INTRO_CONFIG.themes["light-faithful"];
  const dark = INTRO_CONFIG.themes["dark"];

  assert.equal(light.backgroundHex, "#ebe8e4");
  assert.equal(dark.backgroundHex, "#120508");
  assert.ok(light.palette.length >= 14, "Light palette should include ~15 colours");
  assert.ok(dark.palette.length >= 6, "Dark palette should include burgundy/blush/cream/gold");

  const lightGroups = new Set(light.palette.map((c) => c.group));
  assert.ok(lightGroups.size >= 8, "Light palette should span 8 distinct colour groups");

  for (const color of [...light.palette, ...dark.palette]) {
    assert.ok(color.weight > 0, `Colour ${color.hex} must have positive weight`);
    assert.match(color.hex, /^#[0-9a-fA-F]{6}$/);
  }
});

test("createSeededRng produces identical deterministic sequences for the same seed", () => {
  const a = createSeededRng(INTRO_CONFIG.seed);
  const b = createSeededRng(INTRO_CONFIG.seed);
  for (let i = 0; i < 50; i++) {
    assert.equal(a(), b());
  }
});
