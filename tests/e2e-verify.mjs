import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("/usr/local/share/bun-global/node_modules/playwright");

const PORT = 4201;
const BASE_URL = `http://127.0.0.1:${PORT}`;

function startPreviewServer() {
  const proc = spawn(
    "./node_modules/.bin/vite",
    ["preview", "--port", String(PORT), "--host", "127.0.0.1", "--strictPort"],
    { stdio: ["ignore", "pipe", "pipe"] }
  );

  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Preview server startup timeout")), 15000);
    proc.stdout.on("data", (chunk) => {
      if (String(chunk).includes(String(PORT))) {
        clearTimeout(timer);
        resolve(proc);
      }
    });
    proc.stderr.on("data", (chunk) => {
      const text = String(chunk);
      if (text.toLowerCase().includes("error")) {
        clearTimeout(timer);
        reject(new Error(text));
      }
    });
  });
}

async function assertNoHorizontalOverflow(page, label) {
  const overflow = await page.evaluate(() => {
    return document.documentElement.scrollWidth > window.innerWidth + 1;
  });
  assert.equal(overflow, false, `Horizontal overflow detected at ${label}`);
}

async function assertCompanionNotBlockingLocator(page, locator, label) {
  const companion = page.locator('aside[aria-label="Cherry Blossom Companion"]');
  if ((await companion.count()) === 0) return;
  await locator.scrollIntoViewIfNeeded();
  const cBox = await companion.boundingBox();
  const tBox = await locator.boundingBox();
  if (!cBox || !tBox) return;

  const overlaps =
    cBox.x < tBox.x + tBox.width &&
    cBox.x + cBox.width > tBox.x &&
    cBox.y < tBox.y + tBox.height &&
    cBox.y + cBox.height > tBox.y;

  assert.equal(
    overlaps,
    false,
    `FlowerCompanion overlapped ${label}: companion=${JSON.stringify(cBox)}, target=${JSON.stringify(tBox)}`
  );
}

async function run() {
  const server = await startPreviewServer();
  console.log("Preview server started on", BASE_URL);
  const browser = await chromium.launch({ headless: true });

  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    page.setDefaultTimeout(8000);

    const pageErrors = [];
    const consoleErrors = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.goto(BASE_URL, { waitUntil: "domcontentloaded" });
    console.log("Loaded page");

    // 0. CHERRY-BLOSSOM PROLOGUE (Screen 0 — Steps 1..5 of visitor journey)
    await page.getByRole("heading", { name: /A Little Flower Was Waiting for You/i }).waitFor();
    await page.getByText(/Prunus serrulata · Sakura/i).waitFor();
    await page.getByText(/Psst\.\.\. I think someone special just arrived\./i).waitFor();
    await page.getByRole("button", { name: /Skip Intro and open Birthday Card/i }).waitFor();
    await page.getByRole("button", { name: /Mute music/i }).waitFor();
    await page.getByText(/Wait\.\.\. are you Prachi\?/i).waitFor();

    await page.setViewportSize({ width: 320, height: 568 });
    await page.waitForTimeout(150);
    await assertNoHorizontalOverflow(page, "Prologue @ 320x568");
    await page.setViewportSize({ width: 390, height: 844 });

    // Playful greeting branch: Nope -> Twin -> Show me!
    await page.getByRole("button", { name: /Nope, wrong person\./i }).click();
    await page.getByText(/Excuse me\? I literally rehearsed this introduction\./i).waitFor();
    await page.getByRole("button", { name: /I'm her secret twin\./i }).click();
    await page.getByText(/Does your twin also have a birthday universe waiting for her\?/i).waitFor();
    await page.getByRole("button", { name: /^Show me!$/i }).click();

    // Help Me Bloom mini-game actions
    await page.getByText(/I'm not fully bloomed yet\. Will you help me\?/i).waitFor();
    await page.getByRole("button", { name: /^Water Me$/i }).click();
    await page.getByText(/OH WOW\. I feel expensive now\./i).waitFor();

    await page.getByRole("button", { name: /^Compliment Me$/i }).click();
    await page.getByRole("button", { name: /You're such a drama queen\./i }).click();
    await page.getByText(/botanical lead actress/i).waitFor();

    await page.getByRole("button", { name: /^Tickle Me$/i }).click();
    await page.getByText(/STOPPP! I'm ticklish!/i).waitFor();
    await page.getByRole("button", { name: /^Tickle Me$/i }).click();
    await page.getByText(/Okay fine\.\.\. maybe once more\./i).waitFor();
    await page.getByRole("button", { name: /^Tickle Me$/i }).click();
    await page.getByText(/You're enjoying this way too much\./i).waitFor();

    // Open all remaining buds 1..16 using accessible quick grid
    for (let b = 1; b <= 16; b++) {
      await page.getByRole("button", { name: `Open flower bud ${b}`, exact: true }).click();
    }
    await page.getByText("Flowers discovered: 16 / 16").waitFor();
    await page.getByText(/ALL 16 BLOSSOMS OPENED!/i).waitFor();

    await assertNoHorizontalOverflow(page, "Prologue @ 390x844");
    console.log("Prologue (Screen 0) verified");

    // Enter Screen 1 via wax-sealed envelope ("For Prachi 🤍" / "Open Your Birthday Surprise")
    await page.getByRole("button", { name: /Open birthday envelope: For Prachi/i }).click();

    // 1. SCREEN 1 + FLOWER COMPANION CHECKS
    const tapToOpenBtn = page.getByRole("button", { name: /Tap to Open/i }).last();
    await tapToOpenBtn.waitFor();
    await assertNoHorizontalOverflow(page, "Screen 1 @ 390x844");
    await assertCompanionNotBlockingLocator(page, tapToOpenBtn, "Screen 1 Tap to Open");

    // Test Flower Companion Mini-Conversation
    const tapFlowerBtn = page.getByRole("button", { name: /Tap Cherry Blossom Companion to chat/i });
    await tapFlowerBtn.click();
    const bubbleRegion = page.getByRole("region", { name: "Flower Companion message" });
    await bubbleRegion.waitFor();
    // Pick the first conversation choice button inside the bubble
    await bubbleRegion.locator("button").nth(1).click();
    await page.waitForTimeout(150);

    // Test Secret 1: Repeated taps (streaks 2 -> 3 -> 4 -> 5)
    await tapFlowerBtn.click();
    await tapFlowerBtn.click();
    await page.getByText(/STOPPP, I'm ticklish!/i).waitFor();
    await tapFlowerBtn.click();
    await tapFlowerBtn.click();
    await page.getByText(/not a doorbell/i).waitFor();

    // Dismiss speech bubble with Escape
    await page.keyboard.press("Escape");
    await page.waitForTimeout(280);

    // Test Cute Expressions toggle
    const exprBtn = page.getByRole("button", { name: /Cute Expressions/i });
    await exprBtn.click();
    const pressedState = await exprBtn.getAttribute("aria-pressed");
    assert.ok(pressedState === "true" || pressedState === "false");
    await exprBtn.click(); // restore back

    await page.getByRole("button", { name: /Hide Flower Companion/i }).click();
    await page.getByRole("button", { name: /Show Flower Companion/i }).waitFor();

    // Reload to verify sessionStorage hides companion AND localStorage shows "Welcome back, Prachi" banner
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.getByText(/Welcome back, Prachi/i).waitFor();
    await page.getByRole("button", { name: /Continue My Story/i }).click();
    await page.getByRole("button", { name: /Show Flower Companion/i }).click();
    await tapFlowerBtn.waitFor();

    console.log("Screen 1 & Flower Companion core controls verified");
    await page.getByRole("button", { name: /Tap to Open/i }).last().click();

    // 2. SCREEN 2 + SHOW HINT + HIDDEN HEART + COMPLIMENT & GIVE LOVE SECRETS
    await page.getByRole("button", { name: /Open love letter envelope/i }).click();
    await page.getByRole("button", { name: /Skip typing/i }).click();
    await page.waitForTimeout(280);
    // Companion reacted to envelope; test Secret 2 & 3 on its event bubble!
    if ((await bubbleRegion.count()) > 0) {
      const compBtn = bubbleRegion.getByRole("button", { name: /^Compliment$/i });
      if ((await compBtn.count()) > 0) {
        await compBtn.click();
        await bubbleRegion.getByRole("button", { name: /Prachi is prettier/i }).click();
        await page.waitForTimeout(280);
        await bubbleRegion.getByRole("button", { name: /Give Love/i }).click();
        await page.waitForTimeout(280);
        await bubbleRegion.getByRole("button", { name: /Give Love ♥/i }).click();
        await page.waitForTimeout(280);
        await bubbleRegion.getByRole("button", { name: /Give Love ♥/i }).click();
        await page.getByText(/Three hearts full! Secret compliment/i).waitFor();
        await page.keyboard.press("Escape");
        await page.waitForTimeout(280);
      }
    }

    await page.getByRole("button", { name: /Show Hint/i }).click();
    await page.getByText(/Look left/i).waitFor();
    await page.getByRole("button", { name: /Tap tiny hidden heart/i }).click();
    await page.getByText(/Some things are too special to fit into just one letter/i).waitFor();
    await page.keyboard.press("Escape");
    await assertNoHorizontalOverflow(page, "Screen 2 @ 390x844");
    const continueBtn2 = page.getByRole("button", { name: /Continue/i });
    await assertCompanionNotBlockingLocator(page, continueBtn2, "Screen 2 Continue");
    console.log("Screen 2 verified");
    await continueBtn2.click();

    // 3. SCREEN 3
    await page.getByText("I have a little surprise for you").waitFor();
    await page.getByRole("button", { name: /Open Her heart locket/i }).click();
    await page.getByRole("button", { name: /Open Me heart locket/i }).click();
    await page.getByText(/Two halves of one favorite story/i).waitFor();
    await page.keyboard.press("Escape");
    await page.waitForTimeout(280);
    await assertNoHorizontalOverflow(page, "Screen 3 @ 390x844");
    const nextBtn3 = page.getByRole("button", { name: /^Next/i });
    await assertCompanionNotBlockingLocator(page, nextBtn3, "Screen 3 Next");
    console.log("Screen 3 verified");
    await nextBtn3.click();

    // 4. SCREEN 4
    await page.getByText("Would You Like To See It?").waitFor();
    await page.getByRole("button", { name: "NO" }).dispatchEvent("click");
    await page.getByText(/Are you sure\?/i).waitFor();
    console.log("Screen 4 verified");
    await page.getByRole("button", { name: /YES/i }).click();

    // 5. SCREEN 5
    await page.getByText("Yay, Finally You Are Here!").waitFor();
    await page.getByRole("button", { name: /One More Hug/i }).click();
    await page.getByText("One More Hug (1)").waitFor();
    await assertNoHorizontalOverflow(page, "Screen 5 @ 390x844");
    console.log("Screen 5 verified");
    await page.getByRole("button", { name: /^Next/i }).click();

    // 6. SCREEN 6
    await page.getByText("These are for you").waitFor();
    for (const label of [
      /Open Vintage Camera/i,
      /Open Gramophone/i,
      /Open Red Lily/i,
      /Open Wax-Sealed Note/i,
    ]) {
      await page.getByRole("button", { name: label }).click();
      await page.getByRole("dialog").waitFor();
      await page.waitForTimeout(80);
      await page.keyboard.press("Escape");
      await page.getByRole("dialog").waitFor({ state: "detached" });
    }
    await page.getByRole("button", { name: /Open the secret Jar of 16 Reasons/i }).click();
    await page.getByRole("dialog").waitFor();
    await page.getByRole("button", { name: "Read note 1", exact: true }).click();
    await page.getByText(/Reason #1 of 16/i).waitFor();
    await page.getByRole("button", { name: "Read note 16", exact: true }).click();
    await page.getByText(/Reason #16 of 16/i).waitFor();
    await page.keyboard.press("Escape");
    await page.getByRole("dialog").waitFor({ state: "detached" });
    await assertNoHorizontalOverflow(page, "Screen 6 @ 390x844");
    console.log("Screen 6 verified");
    await page.getByRole("button", { name: /^Next/i }).click();

    // 7. SCREEN 7 + TWO TRUTHS + FUNNY STICKERS
    await page.getByText("Our Memories").waitFor();
    await page.getByRole("button", { name: /Flip Photo 1/i }).click();
    await page.getByRole("button", { name: /Our Little Timeline/i }).click();
    await page.getByText("First Spark").waitFor();
    await page.keyboard.press("Escape");
    await page.waitForTimeout(220);

    await page.getByRole("button", { name: /Two Truths & a Silly Lie/i }).click();
    await page.getByText(/Round 1 of 3/i).waitFor();
    await page.getByRole("button", { name: /03\./i }).click();
    await page.getByRole("button", { name: /Next Round/i }).waitFor();
    await page.keyboard.press("Escape");
    await page.waitForTimeout(220);

    await page.getByRole("button", { name: "Dramatic Flower", exact: true }).click();
    await page.getByText(/These Polaroids deserve an Oscar\./i).waitFor();
    await assertNoHorizontalOverflow(page, "Screen 7 @ 390x844");
    console.log("Screen 7 verified");
    await page.getByRole("button", { name: /^Next/i }).click();

    // 8. SCREEN 8 + INTERACTIVE BUTTERFLY
    await page.getByText("Flowers For You, My Sweetheart").waitFor();
    await page.getByRole("button", { name: /Blush Rose/i }).click();
    await page.getByRole("button", { name: /Tap to Reveal/i }).click();
    await page.getByText(/always in your corner, Prachi/i).waitFor();

    const butterflyBtn = page.getByRole("button", { name: /Interactive pink butterfly/i });
    await butterflyBtn.click();
    await page.waitForTimeout(350);
    await butterflyBtn.click();
    await page.waitForTimeout(350);
    await butterflyBtn.click();
    await page.getByRole("dialog").waitFor();
    await page.getByText("Butterfly Sparkle Note").waitFor();
    await page.keyboard.press("Escape");
    await page.getByRole("dialog").waitFor({ state: "detached" });

    await page.setViewportSize({ width: 768, height: 1024 });
    await page.waitForTimeout(150);
    await assertNoHorizontalOverflow(page, "Screen 8 @ 768x1024");
    await page.setViewportSize({ width: 390, height: 844 });
    console.log("Screen 8 verified");
    await page.getByRole("button", { name: /^Next/i }).click();

    // 9. SCREEN 9
    await page.getByText(/Dear Prachi/i).waitFor();
    await page.getByRole("button", { name: /Save This Memory/i }).click();
    await page.getByText(/Photo booth strip downloaded!/i).waitFor();
    await page.setViewportSize({ width: 360, height: 640 });
    await page.waitForTimeout(150);
    await assertNoHorizontalOverflow(page, "Screen 9 @ 360x640");
    await page.setViewportSize({ width: 430, height: 932 });
    await page.waitForTimeout(150);
    await assertNoHorizontalOverflow(page, "Screen 9 @ 430x932");
    console.log("Screen 9 verified");
    await page.getByRole("button", { name: /^Next/i }).click();

    // 10. SCREEN 10 (Desktop 1440x900 & 1920x1080) + RETURNING BLOOM BRANCH
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByText("Song That Reminds Me Of You").waitFor();
    await page.getByRole("button", { name: /16-Candle Cake/i }).click();
    await page.getByText(/Make a wish, Prachi/i).waitFor();
    await page.getByRole("button", { name: /Blow the Candles/i }).click();
    await page.getByText(/Wish Made!/i).waitFor();
    await page.getByRole("button", { name: /Open final birthday wish envelope/i }).click();
    await page.getByRole("button", { name: /Open Final Celebration/i }).click();
    await page.getByText(/Some people just make everything bloom/i).waitFor();
    await page.getByRole("heading", { name: /Happy 16th Birthday, Prachi/i }).waitFor();
    await page.getByText(/Made with love, by low budget eiffel tower/i).waitFor();
    await page.getByRole("button", { name: /Keep This Forever/i }).click();
    await page.getByText(/Birthday card saved as PNG!/i).waitFor();
    await assertNoHorizontalOverflow(page, "Screen 10 @ 1440x900");
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.waitForTimeout(150);
    await assertNoHorizontalOverflow(page, "Screen 10 @ 1920x1080");
    console.log("Screen 10 verified");

    // Measure CLS & animation frame cadence across key interactive transitions
    await page.evaluate(() => {
      window.__qaCls = 0;
      window.__qaFrames = [];
      window.__qaRafActive = true;
      if (typeof PerformanceObserver !== "undefined") {
        try {
          const obs = new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              if (!entry.hadRecentInput) {
                window.__qaCls += entry.value;
              }
            }
          });
          obs.observe({ type: "layout-shift", buffered: true });
        } catch {
          // ignore if unsupported
        }
      }
      let prev = performance.now();
      const tick = (now) => {
        if (!window.__qaRafActive) return;
        window.__qaFrames.push(now - prev);
        prev = now;
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });

    // Test Lightbox navigation & flip on Screen 7 via dot jump
    await page.getByRole("button", { name: /Back to Finale Page/i }).click();
    await page.getByRole("button", { name: "Go to page 7 of 10", exact: true }).click();
    await page.getByText("Our Memories").waitFor();
    await page.getByRole("button", { name: /Enlarge Photo 2/i }).click();
    const lbDialog = page.getByRole("dialog");
    await lbDialog.waitFor();
    await lbDialog.getByRole("button", { name: /^Flip$/i }).click();
    await lbDialog.getByRole("button", { name: "Next memory", exact: true }).click();
    await lbDialog.getByRole("button", { name: "Previous memory", exact: true }).click();
    await page.keyboard.press("Escape");
    await page.getByRole("dialog").waitFor({ state: "detached" });

    // Verify Animation Intensity modes: Gentle -> Minimal (Reduced) -> Full Magic
    await page.getByRole("button", { name: /Scrapbook settings and content customizer/i }).click();
    await page.getByRole("dialog").waitFor();
    await page.getByRole("button", { name: /^Gentle$/i }).click();
    await page.keyboard.press("Escape");
    await page.getByRole("dialog").waitFor({ state: "detached" });
    await page.getByRole("button", { name: "Go to page 8 of 10", exact: true }).click();
    await page.getByText("Flowers For You, My Sweetheart").waitFor();
    await page.waitForTimeout(350);

    await page.getByRole("button", { name: /Scrapbook settings and content customizer/i }).click();
    await page.getByRole("dialog").waitFor();
    await page.getByRole("button", { name: /^Minimal$/i }).click();
    await page.keyboard.press("Escape");
    await page.getByRole("dialog").waitFor({ state: "detached" });
    await page.getByRole("button", { name: "Go to page 2 of 10", exact: true }).click();
    await page.getByRole("button", { name: /Open love letter envelope/i }).waitFor();
    await page.waitForTimeout(250);

    await page.getByRole("button", { name: /Scrapbook settings and content customizer/i }).click();
    await page.getByRole("dialog").waitFor();
    await page.getByRole("button", { name: /^Full Magic$/i }).click();
    await page.keyboard.press("Escape");
    await page.getByRole("dialog").waitFor({ state: "detached" });

    // Replay Flower Intro -> Skip Intro flow
    await page.getByRole("button", { name: "Go to page 10 of 10", exact: true }).click();
    await page.getByRole("button", { name: /Open final birthday wish envelope/i }).click();
    await page.getByRole("button", { name: /Open Final Celebration/i }).click();
    await page.getByRole("button", { name: /Relive Our Little Story/i }).click();
    await page.getByRole("button", { name: /Replay Flower Intro/i }).click();
    await page.getByRole("heading", { name: /A Little Flower Was Waiting for You/i }).waitFor();
    await page.getByRole("button", { name: /Skip Intro and open Birthday Card/i }).click();
    await page.getByRole("button", { name: /Tap to open Prachi's birthday card/i }).waitFor();

    const perfSummary = await page.evaluate(() => {
      window.__qaRafActive = false;
      const frames = window.__qaFrames || [];
      const sorted = [...frames].sort((a, b) => a - b);
      const p95 = sorted.length ? sorted[Math.floor(sorted.length * 0.95)] : 0;
      const maxFrame = sorted.length ? sorted[sorted.length - 1] : 0;
      const longFrames = frames.filter((dt) => dt > 50).length;
      return {
        cls: Number((window.__qaCls || 0).toFixed(4)),
        totalFrames: frames.length,
        p95FrameMs: Number(p95.toFixed(2)),
        maxFrameMs: Number(maxFrame.toFixed(2)),
        longFramesOver50ms: longFrames,
      };
    });
    console.log("Smoothness metrics:", JSON.stringify(perfSummary));
    assert.ok(perfSummary.cls < 0.1, `High CLS detected: ${perfSummary.cls}`);

    assert.equal(pageErrors.length, 0, `Page errors: ${pageErrors.join("; ")}`);
    assert.equal(consoleErrors.length, 0, `Console errors: ${consoleErrors.join("; ")}`);

    console.log("ALL PROLOGUE + FLOWER COMPANION + 10 SCREENS + EXTRAS + VIEWPORT + SMOOTHNESS CHECKS PASSED!");
  } finally {
    await browser.close();
    server.kill("SIGKILL");
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
