// ============================================================================
// FLOWER WALL ENTRY ANIMATION — CONFIGURATION
// ============================================================================
// All tunables for Prachi's 16th-birthday entry animation live in this file.
// Edit colours, flower counts, timings, theme ("light-faithful" | "dark"),
// repeat-visit behaviour, or page titles here.
// ============================================================================

export type EntryTheme = "light-faithful" | "dark";
export type RepeatVisitMode = "short" | "skip" | "full";
export type FlowerFamily = "rosette" | "poppy" | "pompom";

export interface PaletteColorSpec {
  /** Logical colour group name (touching neighbours never share the same group). */
  group: string;
  /** Primary petal hex colour. */
  hex: string;
  /** Optional lighter tip hex (auto-derived if omitted). */
  tipHex?: string;
  /** Optional deeper base hex (auto-derived if omitted). */
  baseHex?: string;
  /** Relative selection weight across the flower wall. */
  weight: number;
  /** Special mint poppy centre styling (grey-blue ring + yellow-green dot). */
  isMintPoppy?: boolean;
}

export interface ThemeVisuals {
  backgroundHex: string;
  grainAlpha: number;
  heartBowHex: string;
  skipTextHex: string;
  palette: PaletteColorSpec[];
}

export interface IntroTimings {
  /** End of initial heart-bow + first cluster pop-in (seconds). */
  heartPopEnd: number;
  /** End of spiral growth phase (seconds). */
  growEnd: number;
  /** End of dense wall hold/breathing phase (seconds). */
  holdEnd: number;
  /** End of curtain reveal phase (seconds). */
  revealEnd: number;
  /** Duration of each individual flower's ghostly-to-sharp entrance (seconds). */
  flowerEntranceDuration: number;
  /** Delay before the subtle "Skip" button appears (seconds). */
  skipAppearDelay: number;
  /** Total duration when replaying in shortened repeat-visit mode (seconds). */
  shortDuration: number;
  /** Simple crossfade duration when prefers-reduced-motion is active (seconds). */
  reducedMotionDuration: number;
}

export interface IntroConfig {
  /** Visual theme: "light-faithful" (warm off-white + vibrant bouquet) or "dark" (burgundy/gold). */
  entryTheme: EntryTheme;
  /** Number of procedural flowers spawned. */
  flowerCount: {
    desktop: number;
    mobile: number;
    mobileBreakpointPx: number;
  };
  /** Phase timings in seconds. */
  timings: IntroTimings;
  /** Spiral origin as a fraction of viewport width/height (0..1). */
  originX: number;
  originY: number;
  /** Horizontal centre of the parting curtain seam as a fraction of viewport width (0..1). */
  seamX: number;
  /** Soft feathered edge width on each side of the curtain seam (CSS px). */
  seamFeatherPx: number;
  /** Slow whole-pattern rotation speed in degrees per second. */
  spiralRotationDegPerSec: number;
  /** Camera zoom factor at the end of the animation (starts at 1.0). */
  zoomEnd: number;
  /** Allow visitors to skip straight to the curtain reveal. */
  skipEnabled: boolean;
  /** Show a "Replay intro" control in the site's settings menu. */
  replayEnabled: boolean;
  /** Behaviour on page refresh within the same browser session. */
  repeatMode: RepeatVisitMode;
  /** Deterministic PRNG seed so the spiral layout is identical every time. */
  seed: number;
  /** Browser tab titles during and after the intro. */
  titles: {
    duringIntro: string;
    afterReveal: string;
  };
  /** Accessible announcement read once when the intro starts. */
  ariaAnnouncement: string;
  /** Theme-specific background and flower palettes. */
  themes: Record<EntryTheme, ThemeVisuals>;
}

/**
 * Light-faithful palette (default):
 * - pink (14%): #f27ea3 / #e8467f / #f2a6b8
 * - orange (11%): #e8741f
 * - red-coral (10%): #e5392f
 * - golden yellow + cream (12%): #f3c64a + #f5e6b8
 * - mint + sage (14%): #8fd0b5 + #6fa77d
 * - white + grey-white (14%): #f4f3ef + #c8c6c2
 * - periwinkle / cornflower (11%): #6f8fe0 / #4a78d6
 * - violet / lavender (10%): #8a5fd0 / #b9a4e8
 */
const LIGHT_FAITHFUL_PALETTE: PaletteColorSpec[] = [
  { group: "pink", hex: "#f27ea3", tipHex: "#fbc2d4", baseHex: "#c94272", weight: 5 },
  { group: "pink", hex: "#e8467f", tipHex: "#f78cb1", baseHex: "#ad2253", weight: 4.5 },
  { group: "pink", hex: "#f2a6b8", tipHex: "#fce0e7", baseHex: "#cf6c86", weight: 4.5 },

  { group: "orange", hex: "#e8741f", tipHex: "#f7a960", baseHex: "#b5480a", weight: 11 },

  { group: "red-coral", hex: "#e5392f", tipHex: "#f5766e", baseHex: "#a81a14", weight: 10 },

  { group: "yellow-cream", hex: "#f3c64a", tipHex: "#fce497", baseHex: "#c98f16", weight: 7 },
  { group: "yellow-cream", hex: "#f5e6b8", tipHex: "#fff8e1", baseHex: "#d1b87c", weight: 5 },

  { group: "mint-sage", hex: "#8fd0b5", tipHex: "#c5ebd9", baseHex: "#4e967b", weight: 8, isMintPoppy: true },
  { group: "mint-sage", hex: "#6fa77d", tipHex: "#a6cfb0", baseHex: "#42734e", weight: 6, isMintPoppy: true },

  { group: "white", hex: "#f4f3ef", tipHex: "#ffffff", baseHex: "#cfcdc6", weight: 9 },
  { group: "white", hex: "#c8c6c2", tipHex: "#e6e4e0", baseHex: "#96938d", weight: 5 },

  { group: "periwinkle", hex: "#6f8fe0", tipHex: "#a8bef5", baseHex: "#3f5db5", weight: 6 },
  { group: "periwinkle", hex: "#4a78d6", tipHex: "#89acee", baseHex: "#294da3", weight: 5 },

  { group: "violet", hex: "#8a5fd0", tipHex: "#bd9ff0", baseHex: "#59329e", weight: 5.5 },
  { group: "violet", hex: "#b9a4e8", tipHex: "#e1d6fa", baseHex: "#7d64b8", weight: 4.5 },
];

/**
 * Dark scrapbook variant: burgundy, blush, cream, and antique gold.
 */
const DARK_SCRAPBOOK_PALETTE: PaletteColorSpec[] = [
  { group: "burgundy", hex: "#8b1a2b", tipHex: "#bd4255", baseHex: "#4f0a15", weight: 18 },
  { group: "burgundy", hex: "#6e1322", tipHex: "#a33245", baseHex: "#3a0710", weight: 12 },
  { group: "blush", hex: "#e8a7b5", tipHex: "#f7d4dc", baseHex: "#b86b7d", weight: 18 },
  { group: "blush", hex: "#d67d92", tipHex: "#f0b4c3", baseHex: "#9c475c", weight: 12 },
  { group: "cream", hex: "#e8dcc4", tipHex: "#faf3e3", baseHex: "#baa98b", weight: 14 },
  { group: "cream", hex: "#f3e6e0", tipHex: "#ffffff", baseHex: "#c7b2a9", weight: 8 },
  { group: "gold", hex: "#c9a45c", tipHex: "#ebd094", baseHex: "#8f6d29", weight: 10 },
  { group: "gold", hex: "#b0893f", tipHex: "#dec07e", baseHex: "#75551a", weight: 8 },
];

export const INTRO_CONFIG: IntroConfig = {
  entryTheme: "light-faithful",
  flowerCount: {
    desktop: 600,
    mobile: 350,
    mobileBreakpointPx: 640,
  },
  timings: {
    heartPopEnd: 0.4,
    growEnd: 4.5,
    holdEnd: 5.8,
    revealEnd: 8.3,
    flowerEntranceDuration: 0.7,
    skipAppearDelay: 1.2,
    shortDuration: 2.5,
    reducedMotionDuration: 0.8,
  },
  originX: 0.5,
  originY: 0.62,
  seamX: 0.27,
  seamFeatherPx: 24,
  spiralRotationDegPerSec: 5,
  zoomEnd: 1.15,
  skipEnabled: true,
  replayEnabled: true,
  repeatMode: "short",
  seed: 20261209,
  titles: {
    duringIntro: "A Little Something For You",
    afterReveal: "Happy Birthday, Prachi",
  },
  ariaAnnouncement: "A surprise for Prachi is opening",
  themes: {
    "light-faithful": {
      backgroundHex: "#ebe8e4",
      grainAlpha: 0.028,
      heartBowHex: "#d8232a",
      skipTextHex: "#3a2418",
      palette: LIGHT_FAITHFUL_PALETTE,
    },
    dark: {
      backgroundHex: "#120508",
      grainAlpha: 0.03,
      heartBowHex: "#d8232a",
      skipTextHex: "#f3e6e0",
      palette: DARK_SCRAPBOOK_PALETTE,
    },
  },
};
