// ============================================================================
// FLOWER WALL SIMULATION & CANVAS ENGINE (Framework-Free)
// ============================================================================
// Manages deterministic golden-angle spiral layout, colour-neighbour spacing,
// ghostly-to-sharp flower entrances, breathing hold phase, and destination-out
// feathered curtain reveal. Runs purely on requestAnimationFrame.
// ============================================================================

import { IntroConfig } from "./introConfig";
import {
  buildSpriteBank,
  createSeededRng,
  FlowerSprite,
  SpriteBank,
} from "./spritePainter";

const GOLDEN_ANGLE_RAD = (137.508 * Math.PI) / 180;
const INITIAL_CLUSTER_COUNT = 10;

interface FlowerInstance {
  index: number;
  /** Offset from spiral origin (ox, oy) in CSS px before rotation/zoom. */
  dx: number;
  dy: number;
  /** Visual diameter in CSS px. */
  diameter: number;
  /** Base rotation in radians. */
  baseRotation: number;
  /** Spawn time in seconds (already scaled for short mode). */
  spawnTime: number;
  /** Breathing oscillation phase offset. */
  breathPhase: number;
  /** Individual reveal speed/rotation variance. */
  revealVariance: number;
  /** Assigned procedural sprite. */
  sprite: FlowerSprite;
  /** Whether this flower is active (may be culled by adaptive quality). */
  active: boolean;
}

export interface EngineCallbacks {
  onRevealStart?: () => void;
  onComplete?: () => void;
  onSkipAvailable?: () => void;
}

export interface EngineMetrics {
  avgFrameTimeMs: number;
  framesRendered: number;
  adaptiveDowngraded: boolean;
  totalFlowers: number;
  activeFlowers: number;
  spriteCount: number;
}

export interface FlowerEngineOptions {
  canvas: HTMLCanvasElement;
  config: IntroConfig;
  isShortMode: boolean;
  isReducedMotion: boolean;
  callbacks?: EngineCallbacks;
}

// ----------------------------------------------------------------------------
// Easing Functions
// ----------------------------------------------------------------------------

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function easeOutBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

// ----------------------------------------------------------------------------
// FlowerWallEngine
// ----------------------------------------------------------------------------

export class FlowerWallEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private config: IntroConfig;
  private callbacks: EngineCallbacks;
  private isShortMode: boolean;
  private isReducedMotion: boolean;

  private width = 0;
  private height = 0;
  private dpr = 1;

  private bank: SpriteBank | null = null;
  private bgGrainPattern: CanvasPattern | null = null;
  private flowers: FlowerInstance[] = [];

  private rafId: number | null = null;
  private lastTimestamp: number | null = null;
  private elapsed = 0;
  private paused = false;
  private destroyed = false;
  private revealStarted = false;
  private skipNotified = false;
  private completed = false;

  // Scaled phase timestamps (seconds)
  private heartPopEnd = 0.4;
  private growEnd = 4.5;
  private holdEnd = 5.8;
  private revealEnd = 8.3;
  private entranceDuration = 0.7;
  private skipAppearDelay = 1.2;

  // Adaptive performance tracking
  private earlyFrameSumMs = 0;
  private earlyFrameCount = 0;
  private adaptiveChecked = false;
  private adaptiveDowngraded = false;
  private useBlurSprites = true;
  private totalFrameSumMs = 0;
  private totalFrameCount = 0;

  constructor(options: FlowerEngineOptions) {
    this.canvas = options.canvas;
    const ctx = this.canvas.getContext("2d", { alpha: true });
    if (!ctx) {
      throw new Error("Could not initialize 2D canvas context for FlowerWallIntro.");
    }
    this.ctx = ctx;
    this.config = options.config;
    this.isShortMode = options.isShortMode;
    this.isReducedMotion = options.isReducedMotion;
    this.callbacks = options.callbacks ?? {};

    this.computeTimings();
    this.updateViewportMetrics();

    if (!this.isReducedMotion) {
      const theme = this.config.themes[this.config.entryTheme];
      this.bank = buildSpriteBank(
        theme.palette,
        theme.heartBowHex,
        this.dpr,
        this.config.seed
      );
      this.bgGrainPattern = this.ctx.createPattern(this.bank.paperGrainTile, "repeat");
      this.buildLayout();
    }
  }

  private computeTimings(): void {
    const t = this.config.timings;
    if (this.isReducedMotion) {
      this.heartPopEnd = 0;
      this.growEnd = 0;
      this.holdEnd = 0;
      this.revealEnd = t.reducedMotionDuration;
      this.entranceDuration = 0;
      this.skipAppearDelay = 999;
      return;
    }

    const scale = this.isShortMode ? t.shortDuration / t.revealEnd : 1;
    this.heartPopEnd = t.heartPopEnd * scale;
    this.growEnd = t.growEnd * scale;
    this.holdEnd = t.holdEnd * scale;
    this.revealEnd = t.revealEnd * scale;
    this.entranceDuration = Math.max(0.28, t.flowerEntranceDuration * scale);
    this.skipAppearDelay = this.isShortMode
      ? Math.min(0.6, t.skipAppearDelay * scale)
      : t.skipAppearDelay;
  }

  private updateViewportMetrics(): void {
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    const isMobile = w < this.config.flowerCount.mobileBreakpointPx;
    const maxDpr = isMobile ? 1.5 : 2;
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);

    this.width = w;
    this.height = h;
    this.dpr = dpr;

    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /**
   * Builds the deterministic golden-angle spiral layout for the current viewport.
   * Called on init and on resize/orientation change without resetting elapsed time.
   */
  private buildLayout(): void {
    if (!this.bank || this.bank.sprites.length === 0) return;

    const rng = createSeededRng(this.config.seed);
    const isMobile = this.width < this.config.flowerCount.mobileBreakpointPx;
    const targetCount = isMobile
      ? this.config.flowerCount.mobile
      : this.config.flowerCount.desktop;

    const ox = this.width * this.config.originX;
    const oy = this.height * this.config.originY;

    // Distance from origin to farthest screen corner
    const maxCornerDist = Math.max(
      Math.hypot(ox, oy),
      Math.hypot(this.width - ox, oy),
      Math.hypot(ox, this.height - oy),
      Math.hypot(this.width - ox, this.height - oy)
    );

    // Choose k so the outermost flowers pass well beyond the farthest corner
    const preliminaryAvgDiam = this.width * 0.11;
    const k = (maxCornerDist + preliminaryAvgDiam * 0.65) / Math.sqrt(targetCount);

    // Average diameter ~11% of screen width, with a floor ensuring 40-60% overlap on tall portrait screens
    const avgDiam = Math.max(this.width * 0.11, k * 3.15);
    const minDiam = Math.max(this.width * 0.07, avgDiam * 0.72);
    const maxDiam = Math.max(this.width * 0.17, avgDiam * 1.32);

    // Spatial grid for O(1) touching-neighbour colour checks
    const cellSize = Math.max(24, maxDiam * 0.9);
    const grid = new Map<string, FlowerInstance[]>();
    const cellKey = (cx: number, cy: number) => `${cx},${cy}`;

    const flowers: FlowerInstance[] = [];

    for (let i = 0; i < targetCount; i++) {
      const angle = i * GOLDEN_ANGLE_RAD;
      const baseRadius = i === 0 ? 0 : k * Math.sqrt(i);

      // +/- 8% positional jitter (with tiny organic offset for the central cluster)
      const jitterMag = Math.max(avgDiam * 0.06, baseRadius * 0.08);
      const jx = (rng() - 0.5) * 2 * jitterMag;
      const jy = (rng() - 0.5) * 2 * jitterMag;
      const dx = Math.cos(angle) * baseRadius + jx;
      const dy = Math.sin(angle) * baseRadius + jy;

      // Size multiplier 0.8 - 1.25 clamped within range
      const mult = 0.8 + rng() * 0.45;
      const diameter = clamp(avgDiam * mult, minDiam, maxDiam);
      const radius = diameter * 0.5;

      // Collect colour groups of already-placed touching neighbours
      const gx = Math.floor(dx / cellSize);
      const gy = Math.floor(dy / cellSize);
      const forbiddenGroups = new Set<string>();

      for (let nx = gx - 1; nx <= gx + 1; nx++) {
        for (let ny = gy - 1; ny <= gy + 1; ny++) {
          const bucket = grid.get(cellKey(nx, ny));
          if (!bucket) continue;
          for (let b = 0; b < bucket.length; b++) {
            const other = bucket[b];
            const dist = Math.hypot(dx - other.dx, dy - other.dy);
            if (dist < (radius + other.diameter * 0.5) * 0.92) {
              forbiddenGroups.add(other.sprite.colorGroup);
            }
          }
        }
      }

      const sprite = this.pickWeightedSprite(rng, forbiddenGroups);

      // Spawn time: first 10 flowers form the initial cluster under the heart bow (0.0-0.35s)
      let spawnTime: number;
      if (i < INITIAL_CLUSTER_COUNT) {
        spawnTime = (i / INITIAL_CLUSTER_COUNT) * this.heartPopEnd * 0.85;
      } else {
        const norm = (i - INITIAL_CLUSTER_COUNT) / Math.max(1, targetCount - INITIAL_CLUSTER_COUNT);
        const jitterTime = rng() * (this.isShortMode ? 0.03 : 0.1);
        spawnTime =
          this.heartPopEnd +
          (this.growEnd - this.heartPopEnd) * Math.pow(norm, 0.8) +
          jitterTime;
      }

      const inst: FlowerInstance = {
        index: i,
        dx,
        dy,
        diameter,
        baseRotation: rng() * Math.PI * 2,
        spawnTime,
        breathPhase: rng() * Math.PI * 2,
        revealVariance: 0.85 + rng() * 0.35,
        sprite,
        active: !this.adaptiveDowngraded || i < INITIAL_CLUSTER_COUNT || i % 5 < 3,
      };

      flowers.push(inst);

      const key = cellKey(gx, gy);
      const list = grid.get(key);
      if (list) list.push(inst);
      else grid.set(key, [inst]);
    }

    this.flowers = flowers;
  }

  private pickWeightedSprite(
    rng: () => number,
    forbiddenGroups: Set<string>
  ): FlowerSprite {
    const bank = this.bank!;
    const sprites = bank.sprites;

    let totalWeight = 0;
    for (let i = 0; i < sprites.length; i++) {
      if (!forbiddenGroups.has(sprites[i].colorGroup)) {
        totalWeight += sprites[i].weight;
      }
    }

    // Fallback if all groups happen to be touching
    const allowForbidden = totalWeight <= 0;
    if (allowForbidden) {
      for (let i = 0; i < sprites.length; i++) {
        totalWeight += sprites[i].weight;
      }
    }

    let r = rng() * totalWeight;
    for (let i = 0; i < sprites.length; i++) {
      const s = sprites[i];
      if (!allowForbidden && forbiddenGroups.has(s.colorGroup)) continue;
      r -= s.weight;
      if (r <= 0) return s;
    }

    return sprites[sprites.length - 1];
  }

  // --------------------------------------------------------------------------
  // Lifecycle Controls
  // --------------------------------------------------------------------------

  public start(): void {
    if (this.destroyed || this.rafId !== null) return;
    this.lastTimestamp = null;

    if (this.isReducedMotion && !this.revealStarted) {
      this.revealStarted = true;
      this.callbacks.onRevealStart?.();
    }

    // Draw initial frame immediately so there is zero blank flash
    this.renderFrame();
    this.rafId = window.requestAnimationFrame(this.tick);
  }

  public setPaused(paused: boolean): void {
    if (this.paused === paused || this.destroyed) return;
    this.paused = paused;
    if (paused) {
      this.lastTimestamp = null;
    } else if (this.rafId === null && !this.completed) {
      this.rafId = window.requestAnimationFrame(this.tick);
    }
  }

  public resize(): void {
    if (this.destroyed) return;
    this.updateViewportMetrics();
    if (!this.isReducedMotion) {
      this.buildLayout();
    }
    this.renderFrame();
  }

  public skipToReveal(): void {
    if (this.destroyed || this.completed) return;
    if (this.elapsed < this.holdEnd) {
      // Jump straight to the start of the curtain reveal
      this.elapsed = this.holdEnd;
    }
    if (!this.revealStarted) {
      this.revealStarted = true;
      this.callbacks.onRevealStart?.();
    }
  }

  public getMetrics(): EngineMetrics {
    const activeCount = this.flowers.reduce((acc, f) => acc + (f.active ? 1 : 0), 0);
    return {
      avgFrameTimeMs:
        this.totalFrameCount > 0 ? this.totalFrameSumMs / this.totalFrameCount : 0,
      framesRendered: this.totalFrameCount,
      adaptiveDowngraded: this.adaptiveDowngraded,
      totalFlowers: this.flowers.length,
      activeFlowers: activeCount,
      spriteCount: this.bank?.sprites.length ?? 0,
    };
  }

  public destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.flowers = [];
    this.bgGrainPattern = null;
    if (this.bank) {
      this.bank.dispose();
      this.bank = null;
    }
    this.canvas.width = 0;
    this.canvas.height = 0;
  }

  // --------------------------------------------------------------------------
  // Animation Loop
  // --------------------------------------------------------------------------

  private tick = (now: number): void => {
    this.rafId = null;
    if (this.destroyed || this.completed || this.paused) return;

    if (this.lastTimestamp === null) {
      this.lastTimestamp = now;
    }

    const rawDtMs = now - this.lastTimestamp;
    this.lastTimestamp = now;

    // Clamp dt to 50ms so background throttling or GC pauses never cause jarring jumps
    const dtSec = Math.min(rawDtMs, 50) / 1000;
    this.elapsed += dtSec;

    // Track frame time for performance telemetry & adaptive downgrade (first 1.5s)
    if (rawDtMs > 0 && rawDtMs < 200) {
      this.totalFrameSumMs += rawDtMs;
      this.totalFrameCount += 1;

      if (!this.adaptiveChecked && !this.isReducedMotion) {
        this.earlyFrameSumMs += rawDtMs;
        this.earlyFrameCount += 1;
        if (this.elapsed >= 1.5 && this.earlyFrameCount >= 10) {
          this.adaptiveChecked = true;
          const earlyAvg = this.earlyFrameSumMs / this.earlyFrameCount;
          if (earlyAvg > 22) {
            this.applyAdaptiveDowngrade();
          }
        }
      }
    }

    // Notify skip button availability
    if (!this.skipNotified && this.elapsed >= this.skipAppearDelay) {
      this.skipNotified = true;
      this.callbacks.onSkipAvailable?.();
    }

    // Notify reveal start so Screen 1 can begin its gentle fade/rise
    if (!this.revealStarted && this.elapsed >= this.holdEnd) {
      this.revealStarted = true;
      this.callbacks.onRevealStart?.();
    }

    this.renderFrame();

    if (this.elapsed >= this.revealEnd) {
      this.completed = true;
      this.callbacks.onComplete?.();
      return;
    }

    this.rafId = window.requestAnimationFrame(this.tick);
  };

  private applyAdaptiveDowngrade(): void {
    this.adaptiveDowngraded = true;
    this.useBlurSprites = false;
    // Keep ~60% of flowers (always keep initial cluster)
    for (let i = INITIAL_CLUSTER_COUNT; i < this.flowers.length; i++) {
      this.flowers[i].active = i % 5 < 3;
    }
  }

  // --------------------------------------------------------------------------
  // Frame Rendering
  // --------------------------------------------------------------------------

  private renderFrame(): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const theme = this.config.themes[this.config.entryTheme];

    ctx.clearRect(0, 0, w, h);

    // Reduced-motion mode: simple 0.8s fade from warm off-white to Screen 1
    if (this.isReducedMotion) {
      const p = clamp(this.elapsed / Math.max(0.01, this.revealEnd), 0, 1);
      const alpha = 1 - easeOutCubic(p);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = theme.backgroundHex;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
      return;
    }

    // 1. Fill warm off-white (or dark variant) background + subtle 2-3% paper grain
    ctx.fillStyle = theme.backgroundHex;
    ctx.fillRect(0, 0, w, h);

    if (this.bgGrainPattern) {
      ctx.save();
      ctx.globalAlpha = theme.grainAlpha;
      ctx.fillStyle = this.bgGrainPattern;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // 2. Global spiral rotation & gentle camera zoom (1.0 -> zoomEnd)
    const ox = w * this.config.originX;
    const oy = h * this.config.originY;
    const seamCenterX = w * this.config.seamX;

    const totalProgress = clamp(this.elapsed / Math.max(0.01, this.revealEnd), 0, 1);
    const cameraZoom = 1 + (this.config.zoomEnd - 1) * totalProgress;
    const patternRotRad =
      ((this.config.spiralRotationDegPerSec * Math.PI) / 180) * this.elapsed;
    const cosR = Math.cos(patternRotRad);
    const sinR = Math.sin(patternRotRad);

    // Reveal progress (0 before holdEnd, 0..1 during curtain parting)
    const isRevealing = this.elapsed >= this.holdEnd;
    const revealP = isRevealing
      ? clamp((this.elapsed - this.holdEnd) / Math.max(0.01, this.revealEnd - this.holdEnd), 0, 1)
      : 0;
    const revealEase = easeInOutCubic(revealP);

    // 3. Draw flowers in spawn order (newest on top), with heart-bow sitting on top of the first 10
    const flowers = this.flowers;
    let heartDrawn = false;

    for (let i = 0; i < flowers.length; i++) {
      // Draw heart-shaped bow right after the initial 10-flower cluster so later flowers bury it
      if (!heartDrawn && i === INITIAL_CLUSTER_COUNT) {
        this.drawHeartBow(ctx, ox, oy, cameraZoom, revealEase, seamCenterX);
        heartDrawn = true;
      }

      const f = flowers[i];
      if (!f.active) continue;
      if (this.elapsed < f.spawnTime) continue;

      const age = this.elapsed - f.spawnTime;
      const enterP = clamp(age / this.entranceDuration, 0, 1);

      // Entrance scale (0.3 -> 1 easeOutBack), rotation (-40deg -> 0), alpha (0 -> 1)
      const enterScale = 0.3 + 0.7 * easeOutBack(enterP);
      const enterRot = ((-40 * Math.PI) / 180) * (1 - easeOutCubic(enterP));
      let alpha = Math.min(1, enterP * 1.35);

      // Gentle breathing during hold & after settling
      const breathWeight = enterP >= 1 ? 1 : enterP;
      const breathScale =
        1 + 0.02 * breathWeight * Math.sin(this.elapsed * 2.1 + f.breathPhase);
      const breathRot =
        ((3 * Math.PI) / 180) * breathWeight * Math.sin(this.elapsed * 1.55 + f.breathPhase * 1.3);

      // Rotated + zoomed screen coordinates
      const rx = (f.dx * cosR - f.dy * sinR) * cameraZoom;
      const ry = (f.dx * sinR + f.dy * cosR) * cameraZoom;
      let screenX = ox + rx;
      const screenY = oy + ry;

      // Curtain reveal displacement: left of seam slides left, right slides right
      let revealRot = 0;
      if (isRevealing) {
        const dir = screenX < seamCenterX ? -1 : 1;
        const slideDist = revealEase * w * 0.35 * f.revealVariance;
        screenX += dir * slideDist;
        revealRot = dir * ((12 * Math.PI) / 180) * revealEase * f.revealVariance;
        alpha *= clamp(1 - revealEase * 0.92, 0, 1);
      }

      if (alpha <= 0.01) continue;

      const drawSize = f.diameter * cameraZoom * enterScale * breathScale;
      const halfSize = drawSize * 0.5;

      // Off-screen culling
      if (
        screenX + halfSize < -12 ||
        screenX - halfSize > w + 12 ||
        screenY + halfSize < -12 ||
        screenY - halfSize > h + 12
      ) {
        continue;
      }

      // Swap pre-blurred sprite based on entrance progress (zero per-frame ctx.filter)
      let img: HTMLCanvasElement;
      if (!this.useBlurSprites || enterP >= 0.72) {
        img = f.sprite.sharp;
      } else if (enterP >= 0.35) {
        img = f.sprite.blur3;
      } else {
        img = f.sprite.blur7;
      }

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(screenX, screenY);
      ctx.rotate(f.baseRotation + patternRotRad + enterRot + breathRot + revealRot);
      ctx.drawImage(img, -halfSize, -halfSize, drawSize, drawSize);
      ctx.restore();
    }

    if (!heartDrawn) {
      this.drawHeartBow(ctx, ox, oy, cameraZoom, revealEase, seamCenterX);
    }

    // 4. Curtain reveal: punch transparent vertical band with 24px feathered edges
    if (isRevealing && revealEase > 0) {
      const feather = this.config.seamFeatherPx;
      const maxReach = Math.max(seamCenterX, w - seamCenterX) + feather * 2;
      const halfBand = revealEase * maxReach;
      const left = seamCenterX - halfBand;
      const right = seamCenterX + halfBand;
      const bandWidth = right - left;

      if (bandWidth > 1) {
        ctx.save();
        ctx.globalCompositeOperation = "destination-out";

        const grad = ctx.createLinearGradient(left, 0, right, 0);
        const featherStop = clamp(feather / bandWidth, 0.001, 0.49);
        grad.addColorStop(0, "rgba(0, 0, 0, 0)");
        grad.addColorStop(featherStop, "rgba(0, 0, 0, 1)");
        grad.addColorStop(1 - featherStop, "rgba(0, 0, 0, 1)");
        grad.addColorStop(1, "rgba(0, 0, 0, 0)");

        ctx.fillStyle = grad;
        ctx.fillRect(Math.max(0, left), 0, Math.min(w, right) - Math.max(0, left), h);
        ctx.restore();
      }
    }
  }

  private drawHeartBow(
    ctx: CanvasRenderingContext2D,
    ox: number,
    oy: number,
    cameraZoom: number,
    revealEase: number,
    seamCenterX: number
  ): void {
    if (!this.bank) return;
    const popP = clamp(this.elapsed / Math.max(0.05, this.heartPopEnd), 0, 1);
    if (popP <= 0) return;

    const popScale = easeOutBack(popP);
    const size = 24 * cameraZoom * popScale; // ~22-24px heart-shaped bow
    let x = ox;
    let alpha = Math.min(1, popP * 2);

    if (revealEase > 0) {
      const dir = x < seamCenterX ? -1 : 1;
      x += dir * revealEase * this.width * 0.35;
      alpha *= clamp(1 - revealEase, 0, 1);
    }

    if (alpha <= 0.01) return;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, oy);
    ctx.drawImage(this.bank.heartBow, -size * 0.5, -size * 0.5, size, size);
    ctx.restore();
  }
}
