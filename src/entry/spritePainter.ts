// ============================================================================
// PROCEDURAL PAINTERLY FLOWER SPRITE PAINTER (Watercolour / Gouache Style)
// ============================================================================
// Generates ~60 offscreen flower sprites (3 botanical families x ~15 colours
// x 1-2 variants) plus 3 pre-blurred mip levels (0px, 3px, 7px) at load time.
// Never redraws petals per frame.
// ============================================================================

import { FlowerFamily, PaletteColorSpec } from "./introConfig";

/** Deterministic Mulberry32 PRNG so layouts & sprites are 100% reproducible. */
export function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface FlowerSprite {
  id: number;
  family: FlowerFamily;
  colorGroup: string;
  weight: number;
  sharp: HTMLCanvasElement;
  blur3: HTMLCanvasElement;
  blur7: HTMLCanvasElement;
}

export interface SpriteBank {
  sprites: FlowerSprite[];
  byGroup: Map<string, FlowerSprite[]>;
  heartBow: HTMLCanvasElement;
  paperGrainTile: HTMLCanvasElement;
  dispose: () => void;
}

// ----------------------------------------------------------------------------
// Colour Helpers
// ----------------------------------------------------------------------------

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbToRgba(r: number, g: number, b: number, a: number): string {
  return `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}, ${a.toFixed(3)})`;
}

function mixHex(hexA: string, hexB: string, t: number): string {
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const b = Math.round(b1 + (b2 - b1) * t);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

function rgbaFromHex(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return rgbToRgba(r, g, b, alpha);
}

// ----------------------------------------------------------------------------
// Paper Grain Noise Generator (reused for background + flower texture)
// ----------------------------------------------------------------------------

export function createPaperGrainCanvas(size = 128, seed = 918273): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const img = ctx.createImageData(size, size);
  const data = img.data;
  const rng = createSeededRng(seed);

  for (let i = 0; i < data.length; i += 4) {
    // Subtle warm paper fibre speckle
    const n = rng();
    const v = n > 0.5 ? 235 + Math.floor((n - 0.5) * 40) : 165 + Math.floor(n * 80);
    data[i] = v;
    data[i + 1] = Math.max(0, v - 3);
    data[i + 2] = Math.max(0, v - 8);
    data[i + 3] = 255;
  }

  ctx.putImageData(img, 0, 0);
  return canvas;
}

// ----------------------------------------------------------------------------
// Painterly Petal Primitive (2-3 semi-transparent gouache passes)
// ----------------------------------------------------------------------------

interface PetalParams {
  cx: number;
  cy: number;
  angle: number;
  length: number;
  width: number;
  tipHex: string;
  midHex: string;
  baseHex: string;
  ruffle: number; // 0..1 organic waviness at petal tip
  rng: () => number;
}

function traceOrganicPetalPath(
  ctx: CanvasRenderingContext2D,
  length: number,
  width: number,
  ruffle: number,
  rng: () => number
): void {
  const hw = width * 0.5;
  const j1 = (rng() - 0.5) * width * 0.14;
  const j2 = (rng() - 0.5) * width * 0.14;
  const tipJitter = (rng() - 0.5) * length * 0.08;

  ctx.beginPath();
  ctx.moveTo(0, 0);

  // Left edge sweeping out to tip
  ctx.bezierCurveTo(
    -hw * (0.75 + rng() * 0.25),
    length * 0.28,
    -hw * (1.05 + rng() * 0.18) + j1,
    length * 0.78,
    -hw * 0.34,
    length * (0.96 + tipJitter * 0.01)
  );

  // Ruffled or rounded petal tip
  if (ruffle > 0.25) {
    const notches = 2 + Math.floor(rng() * 2);
    for (let k = 0; k < notches; k++) {
      const t0 = -0.34 + (0.68 * k) / notches;
      const t1 = -0.34 + (0.68 * (k + 0.5)) / notches;
      const t2 = -0.34 + (0.68 * (k + 1)) / notches;
      const dip = length * (0.9 + (1 - ruffle) * 0.08 - rng() * 0.07 * ruffle);
      const peak = length * (1.02 + rng() * 0.06 * ruffle);
      ctx.quadraticCurveTo(hw * t1, k % 2 === 0 ? peak : dip, hw * t2, length * (0.96 + (rng() - 0.5) * 0.06));
      void t0;
    }
  } else {
    ctx.quadraticCurveTo(
      (rng() - 0.5) * hw * 0.2,
      length * (1.06 + rng() * 0.04),
      hw * 0.34,
      length * (0.96 - tipJitter * 0.01)
    );
  }

  // Right edge sweeping back to base
  ctx.bezierCurveTo(
    hw * (1.05 + rng() * 0.18) + j2,
    length * 0.78,
    hw * (0.75 + rng() * 0.25),
    length * 0.28,
    0,
    0
  );
  ctx.closePath();
}

function drawPainterlyPetal(ctx: CanvasRenderingContext2D, p: PetalParams): void {
  const passes = 3;
  for (let pass = 0; pass < passes; pass++) {
    ctx.save();
    const rotOffset = ((p.rng() - 0.5) * 4 * Math.PI) / 180; // +/- 2 deg
    const dx = (p.rng() - 0.5) * 3.2;
    const dy = (p.rng() - 0.5) * 3.2;
    const scaleBoost = pass === 0 ? 1.03 : pass === 1 ? 1.0 : 0.94;

    ctx.translate(p.cx + dx, p.cy + dy);
    ctx.rotate(p.angle + rotOffset);
    ctx.scale(scaleBoost, scaleBoost);

    // Radial gradient: deeper at petal base, lighter at petal tip
    const grad = ctx.createRadialGradient(
      0,
      p.length * 0.14,
      p.length * 0.04,
      0,
      p.length * 0.65,
      p.length * 0.95
    );
    const alpha = pass === 0 ? 0.55 : pass === 1 ? 0.85 : 0.42;
    grad.addColorStop(0, rgbaFromHex(p.baseHex, alpha));
    grad.addColorStop(0.45, rgbaFromHex(p.midHex, alpha));
    grad.addColorStop(1, rgbaFromHex(p.tipHex, alpha * 0.92));

    traceOrganicPetalPath(ctx, p.length, p.width, p.ruffle, p.rng);
    ctx.fillStyle = grad;
    ctx.fill();

    // Subtle soft watercolour edge bleed on outer pass
    if (pass === 1) {
      ctx.strokeStyle = rgbaFromHex(p.baseHex, 0.12);
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }
    ctx.restore();
  }
}

// ----------------------------------------------------------------------------
// Botanical Families A, B, C
// ----------------------------------------------------------------------------

/** Family A: Ruffled Rosette (ranunculus / garden rose) */
function paintRosette(
  ctx: CanvasRenderingContext2D,
  size: number,
  color: PaletteColorSpec,
  rng: () => number
): void {
  const cx = size * 0.5;
  const cy = size * 0.5;
  const maxR = size * 0.37;
  const tipHex = color.tipHex ?? mixHex(color.hex, "#ffffff", 0.38);
  const baseHex = color.baseHex ?? mixHex(color.hex, "#2b1016", 0.32);

  const rings = 5 + Math.floor(rng() * 3); // 5-7 concentric rings
  const baseAngleOffset = rng() * Math.PI * 2;

  for (let ring = 0; ring < rings; ring++) {
    const t = ring / (rings - 1); // 0 outer -> 1 inner
    const petalCount = Math.round(9 - t * 3 + (rng() - 0.5) * 1.4); // 6-9 petals per ring
    const ringRadius = maxR * (1 - t * 0.72);
    const petalWidth = ringRadius * (0.85 + (1 - t) * 0.18);

    // Inner rings gradually deepen in colour
    const ringMid = mixHex(color.hex, baseHex, t * 0.45);
    const ringTip = mixHex(tipHex, color.hex, t * 0.42);
    const ringBase = mixHex(baseHex, "#240a10", t * 0.25);

    const twist = baseAngleOffset + ring * 0.58;
    for (let i = 0; i < petalCount; i++) {
      const angle = twist + (i / petalCount) * Math.PI * 2 + (rng() - 0.5) * 0.22;
      drawPainterlyPetal(ctx, {
        cx: cx + Math.cos(angle) * (ringRadius * 0.08),
        cy: cy + Math.sin(angle) * (ringRadius * 0.08),
        angle: angle - Math.PI / 2,
        length: ringRadius,
        width: petalWidth,
        tipHex: ringTip,
        midHex: ringMid,
        baseHex: ringBase,
        ruffle: 0.55 + rng() * 0.35,
        rng,
      });
    }
  }

  // Subtle spiral heart at the centre
  ctx.save();
  ctx.translate(cx, cy);
  const heartR = maxR * 0.17;
  const heartGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, heartR);
  heartGrad.addColorStop(0, rgbaFromHex(mixHex(baseHex, "#1f080d", 0.35), 0.92));
  heartGrad.addColorStop(1, rgbaFromHex(color.hex, 0.0));
  ctx.fillStyle = heartGrad;
  ctx.beginPath();
  ctx.arc(0, 0, heartR, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = rgbaFromHex(mixHex(baseHex, "#1a060b", 0.45), 0.55);
  ctx.lineWidth = Math.max(1.2, size * 0.008);
  ctx.lineCap = "round";
  ctx.beginPath();
  for (let a = 0; a < Math.PI * 3.4; a += 0.22) {
    const r = (a / (Math.PI * 3.4)) * heartR * 0.92;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (a === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();
}

/** Family B: Poppy / Anemone */
function paintPoppy(
  ctx: CanvasRenderingContext2D,
  size: number,
  color: PaletteColorSpec,
  rng: () => number
): void {
  const cx = size * 0.5;
  const cy = size * 0.5;
  const maxR = size * 0.38;
  const tipHex = color.tipHex ?? mixHex(color.hex, "#ffffff", 0.36);
  const baseHex = color.baseHex ?? mixHex(color.hex, "#2c1118", 0.3);

  const petalCount = 5 + Math.floor(rng() * 4); // 5-8 broad overlapping petals
  const startAngle = rng() * Math.PI * 2;

  for (let i = 0; i < petalCount; i++) {
    const angle = startAngle + (i / petalCount) * Math.PI * 2 + (rng() - 0.5) * 0.16;
    const len = maxR * (0.92 + rng() * 0.14);
    const width = len * (0.98 + rng() * 0.24);
    drawPainterlyPetal(ctx, {
      cx,
      cy,
      angle: angle - Math.PI / 2,
      length: len,
      width,
      tipHex,
      midHex: color.hex,
      baseHex,
      ruffle: 0.22 + rng() * 0.2,
      rng,
    });
  }

  // Centre disc (~16% of flower diameter => radius ~0.08 * diameter)
  const discR = maxR * 0.34;
  ctx.save();
  ctx.translate(cx, cy);

  if (color.isMintPoppy) {
    // Mint poppy signature: grey-blue ring (#7f9aa8) + yellow-green dot (#c9d86a)
    ctx.fillStyle = rgbaFromHex("#7f9aa8", 0.92);
    ctx.beginPath();
    ctx.arc(0, 0, discR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = rgbaFromHex("#c9d86a", 0.96);
    ctx.beginPath();
    ctx.arc(0, 0, discR * 0.52, 0, Math.PI * 2);
    ctx.fill();

    // Soft stamen speckles
    const dots = 14 + Math.floor(rng() * 6);
    ctx.fillStyle = rgbaFromHex("#4e6a78", 0.85);
    for (let d = 0; d < dots; d++) {
      const a = (d / dots) * Math.PI * 2 + (rng() - 0.5) * 0.2;
      const r = discR * (0.92 + rng() * 0.35);
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r, Math.sin(a) * r, Math.max(1.2, size * 0.008), 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Classic dark centre disc (#3a2418) ringed with tiny stamen dots (#1f1410)
    const discGrad = ctx.createRadialGradient(0, 0, discR * 0.1, 0, 0, discR);
    discGrad.addColorStop(0, "#291810");
    discGrad.addColorStop(0.7, "#3a2418");
    discGrad.addColorStop(1, rgbaFromHex("#3a2418", 0.82));
    ctx.fillStyle = discGrad;
    ctx.beginPath();
    ctx.arc(0, 0, discR, 0, Math.PI * 2);
    ctx.fill();

    const dots = 12 + Math.floor(rng() * 9); // 12-20 dots
    for (let d = 0; d < dots; d++) {
      const a = (d / dots) * Math.PI * 2 + (rng() - 0.5) * 0.18;
      const r = discR * (1.02 + rng() * 0.34);
      const sx = Math.cos(a) * r;
      const sy = Math.sin(a) * r;

      // Delicate filament
      ctx.strokeStyle = rgbaFromHex("#3a2418", 0.45);
      ctx.lineWidth = Math.max(0.8, size * 0.004);
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * discR * 0.78, Math.sin(a) * discR * 0.78);
      ctx.lineTo(sx, sy);
      ctx.stroke();

      // Stamen dot
      ctx.fillStyle = "#1f1410";
      ctx.beginPath();
      ctx.arc(sx, sy, Math.max(1.4, size * 0.009), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

/** Family C: Fluffy Pom-Pom (peony / carnation) */
function paintPomPom(
  ctx: CanvasRenderingContext2D,
  size: number,
  color: PaletteColorSpec,
  rng: () => number
): void {
  const cx = size * 0.5;
  const cy = size * 0.5;
  const maxR = size * 0.37;
  const tipHex = color.tipHex ?? mixHex(color.hex, "#ffffff", 0.42);
  const baseHex = color.baseHex ?? mixHex(color.hex, "#2c1118", 0.34);

  // 34-42 small frilly petals clustered from outside inward
  const count = 34 + Math.floor(rng() * 9);
  for (let i = 0; i < count; i++) {
    const layerT = i / (count - 1); // 0 outer -> 1 inner
    const angle = i * 2.399963 + rng() * 0.35; // golden-angle distribution inside the pom-pom
    const dist = maxR * (1 - layerT * 0.85) * (0.45 + rng() * 0.22);
    const petalLen = maxR * (0.48 - layerT * 0.18) * (0.85 + rng() * 0.3);
    const petalW = petalLen * (0.72 + rng() * 0.32);

    const mid = mixHex(color.hex, baseHex, layerT * 0.38);
    const tip = mixHex(tipHex, color.hex, layerT * 0.25);

    drawPainterlyPetal(ctx, {
      cx: cx + Math.cos(angle) * dist,
      cy: cy + Math.sin(angle) * dist,
      angle: angle - Math.PI / 2 + (rng() - 0.5) * 0.5,
      length: petalLen,
      width: petalW,
      tipHex: tip,
      midHex: mid,
      baseHex,
      ruffle: 0.78,
      rng,
    });
  }
}

// ----------------------------------------------------------------------------
// Paper Grain Clip + Drop Shadow + Blur Mips
// ----------------------------------------------------------------------------

function finalizeSpriteWithGrainAndShadow(
  rawCanvas: HTMLCanvasElement,
  grainTile: HTMLCanvasElement,
  size: number
): HTMLCanvasElement {
  // 1. Apply 6% multiply paper-grain clipped to flower silhouette
  const textured = document.createElement("canvas");
  textured.width = size;
  textured.height = size;
  const tctx = textured.getContext("2d");
  if (tctx) {
    tctx.drawImage(rawCanvas, 0, 0);
    tctx.save();
    tctx.globalCompositeOperation = "source-atop";
    tctx.globalAlpha = 0.06;
    const pattern = tctx.createPattern(grainTile, "repeat");
    if (pattern) {
      tctx.fillStyle = pattern;
      tctx.fillRect(0, 0, size, size);
    }
    tctx.restore();
  }

  // 2. Render onto final canvas with soft drop shadow (rgba(0,0,0,0.18), blur 6px, offset 0,3px)
  const out = document.createElement("canvas");
  out.width = size;
  out.height = size;
  const octx = out.getContext("2d");
  if (octx) {
    const shadowScale = size / 256;
    octx.save();
    octx.shadowColor = "rgba(0, 0, 0, 0.18)";
    octx.shadowBlur = 6 * shadowScale;
    octx.shadowOffsetX = 0;
    octx.shadowOffsetY = 3 * shadowScale;
    octx.drawImage(textured, 0, 0);
    octx.restore();
  }

  // Free intermediate
  textured.width = 0;
  textured.height = 0;

  return out;
}

function createBlurredVariant(
  source: HTMLCanvasElement,
  blurPx: number,
  targetSize: number
): HTMLCanvasElement {
  const out = document.createElement("canvas");
  out.width = targetSize;
  out.height = targetSize;
  const ctx = out.getContext("2d");
  if (!ctx) return out;

  const scale = targetSize / source.width;
  const scaledBlur = Math.max(1, blurPx * scale);

  if (typeof ctx.filter === "string") {
    ctx.filter = `blur(${scaledBlur.toFixed(2)}px)`;
    ctx.drawImage(source, 0, 0, targetSize, targetSize);
    ctx.filter = "none";
  } else {
    // Fallback soft multi-offset stamp for environments without ctx.filter
    const offsets = [
      [-scaledBlur, 0],
      [scaledBlur, 0],
      [0, -scaledBlur],
      [0, scaledBlur],
      [-scaledBlur * 0.7, -scaledBlur * 0.7],
      [scaledBlur * 0.7, scaledBlur * 0.7],
    ];
    ctx.globalAlpha = 0.24;
    for (const [ox, oy] of offsets) {
      ctx.drawImage(source, ox, oy, targetSize, targetSize);
    }
    ctx.globalAlpha = 0.45;
    ctx.drawImage(source, 0, 0, targetSize, targetSize);
    ctx.globalAlpha = 1;
  }

  return out;
}

// ----------------------------------------------------------------------------
// Tiny Red Heart-Shaped Bow (~22px on screen, #d8232a, soft shadow)
// ----------------------------------------------------------------------------

function createHeartBowSprite(hex: string, size = 96): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const cx = size * 0.5;
  const cy = size * 0.46;
  const s = size * 0.34;
  const lightHex = mixHex(hex, "#ff8b8f", 0.35);
  const darkHex = mixHex(hex, "#5e090d", 0.38);

  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.28)";
  ctx.shadowBlur = size * 0.09;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = size * 0.04;

  // Two delicate ribbon tails beneath the heart-bow
  ctx.strokeStyle = darkHex;
  ctx.lineWidth = s * 0.24;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx - s * 0.08, cy + s * 0.34);
  ctx.quadraticCurveTo(cx - s * 0.36, cy + s * 0.72, cx - s * 0.54, cy + s * 0.96);
  ctx.moveTo(cx + s * 0.08, cy + s * 0.34);
  ctx.quadraticCurveTo(cx + s * 0.36, cy + s * 0.72, cx + s * 0.54, cy + s * 0.96);
  ctx.stroke();

  ctx.strokeStyle = hex;
  ctx.lineWidth = s * 0.16;
  ctx.stroke();

  // Heart-shaped bow body
  const grad = ctx.createRadialGradient(
    cx - s * 0.22,
    cy - s * 0.22,
    s * 0.06,
    cx,
    cy,
    s * 1.15
  );
  grad.addColorStop(0, lightHex);
  grad.addColorStop(0.55, hex);
  grad.addColorStop(1, darkHex);

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(cx, cy + s * 0.72);
  ctx.bezierCurveTo(
    cx - s * 1.15,
    cy + s * 0.12,
    cx - s * 1.05,
    cy - s * 0.82,
    cx,
    cy - s * 0.22
  );
  ctx.bezierCurveTo(
    cx + s * 1.05,
    cy - s * 0.82,
    cx + s * 1.15,
    cy + s * 0.12,
    cx,
    cy + s * 0.72
  );
  ctx.closePath();
  ctx.fill();

  // Centre knot sheen
  ctx.shadowColor = "transparent";
  ctx.fillStyle = rgbaFromHex("#ffd6d8", 0.38);
  ctx.beginPath();
  ctx.ellipse(cx - s * 0.32, cy - s * 0.22, s * 0.16, s * 0.1, -0.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = darkHex;
  ctx.beginPath();
  ctx.ellipse(cx, cy + s * 0.05, s * 0.15, s * 0.12, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  return canvas;
}

// ----------------------------------------------------------------------------
// Public Sprite Bank Builder
// ----------------------------------------------------------------------------

export function buildSpriteBank(
  palette: PaletteColorSpec[],
  heartBowHex: string,
  dpr: number,
  seed: number
): SpriteBank {
  const rng = createSeededRng(seed ^ 0x51a7b3c1);
  const paperGrainTile = createPaperGrainCanvas(128, seed ^ 0x13579bdf);

  // Base 256px scaled cleanly by DPR (capped at 256px so 60 sprites init in <120ms)
  const sharpSize = Math.min(256, Math.round(160 * Math.max(1, Math.min(dpr, 1.6))));
  const blurSize = Math.round(sharpSize * 0.55);

  const families: FlowerFamily[] = ["rosette", "poppy", "pompom"];
  const sprites: FlowerSprite[] = [];
  const byGroup = new Map<string, FlowerSprite[]>();

  let nextId = 0;

  // Target ~60 sprites: 3 families x palette entries (plus a 2nd variant for higher-weight colours)
  for (const color of palette) {
    const variantsForColor = palette.length <= 10 ? 2 : color.weight >= 7 ? 2 : 1;

    for (const family of families) {
      for (let v = 0; v < variantsForColor; v++) {
        // Keep total sprites right around 60
        if (sprites.length >= 64) break;

        const raw = document.createElement("canvas");
        raw.width = sharpSize;
        raw.height = sharpSize;
        const rctx = raw.getContext("2d");

        if (rctx) {
          if (family === "rosette") {
            paintRosette(rctx, sharpSize, color, rng);
          } else if (family === "poppy") {
            paintPoppy(rctx, sharpSize, color, rng);
          } else {
            paintPomPom(rctx, sharpSize, color, rng);
          }
        }

        const sharp = finalizeSpriteWithGrainAndShadow(raw, paperGrainTile, sharpSize);
        raw.width = 0;
        raw.height = 0;

        const blur3 = createBlurredVariant(sharp, 3, blurSize);
        const blur7 = createBlurredVariant(sharp, 7, blurSize);

        const sprite: FlowerSprite = {
          id: nextId++,
          family,
          colorGroup: color.group,
          weight: color.weight / variantsForColor,
          sharp,
          blur3,
          blur7,
        };

        sprites.push(sprite);
        const list = byGroup.get(color.group) ?? [];
        list.push(sprite);
        byGroup.set(color.group, list);
      }
    }
  }

  const heartBow = createHeartBowSprite(heartBowHex, 96);

  const dispose = () => {
    for (const s of sprites) {
      s.sharp.width = 0;
      s.sharp.height = 0;
      s.blur3.width = 0;
      s.blur3.height = 0;
      s.blur7.width = 0;
      s.blur7.height = 0;
    }
    sprites.length = 0;
    byGroup.clear();
    heartBow.width = 0;
    heartBow.height = 0;
    paperGrainTile.width = 0;
    paperGrainTile.height = 0;
  };

  return {
    sprites,
    byGroup,
    heartBow,
    paperGrainTile,
    dispose,
  };
}
