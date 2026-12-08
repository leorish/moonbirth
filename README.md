# Happy 16th Birthday, Prachi — Scrapbook & Flower Wall Intro

A 10-screen vintage romantic scrapbook celebrating Prachi's 16th birthday (9 December 2026, `Asia/Kolkata`), fronted by a procedural watercolour/gouache **Flower Wall** entry animation.

## Run Locally

**Prerequisites:** Node.js

1. Install dependencies:
   ```bash
   npm install --legacy-peer-deps
   ```
2. Start the dev server:
   ```bash
   npm run dev
   ```
3. Typecheck and build for production:
   ```bash
   npm run lint
   npm run build
   ```
4. Run unit tests:
   ```bash
   npx tsx tests/scrapbook.test.ts
   npx tsx tests/flowerWall.test.ts
   ```

---

## Customizing the Flower Wall Entry Animation

All entry animation tunables live in [`src/entry/introConfig.ts`](src/entry/introConfig.ts):

- **Switch between light and dark themes (`entryTheme`)**:
  - `"light-faithful"` *(default)*: warm off-white paper background (`#ebe8e4`) with the vibrant 8-group painterly bouquet.
  - `"dark"`: deep burgundy background (`#120508`) with a burgundy, blush pink, cream, and antique gold palette matching the scrapbook.
- **Change flower colours (`themes["light-faithful"].palette` / `themes["dark"].palette`)**:
  - Edit `hex`, optional `tipHex` / `baseHex`, `group` (touching neighbours never share the same `group`), and `weight` (relative frequency).
- **Adjust flower count (`flowerCount`)**:
  - `desktop: 600`, `mobile: 350`, `mobileBreakpointPx: 640`.
- **Adjust timings (`timings`)**:
  - `heartPopEnd` (`0.4s`), `growEnd` (`4.5s`), `holdEnd` (`5.8s`), `revealEnd` (`8.3s`), `flowerEntranceDuration` (`0.7s`), `skipAppearDelay` (`1.2s`), `shortDuration` (`2.5s`), `reducedMotionDuration` (`0.8s`).
- **Adjust repeat-visit behaviour (`repeatMode`)**:
  - `"short"` *(default)*: plays a shortened 2.5s version on refresh in the same tab session.
  - `"skip"`: skips straight to the scrapbook on refresh in the same session.
  - `"full"`: always plays the full 8.3s animation.
  - Visitors can also replay the full animation anytime via **Preferences (gear icon) → Experience & Progress → Replay intro**.
- **Change browser tab titles (`titles`)**:
  - `duringIntro`: `"A Little Something For You"`
  - `afterReveal`: `"Happy Birthday, Prachi"`

### Entry Animation Architecture

| File | Responsibility |
| --- | --- |
| `src/entry/introConfig.ts` | All palettes, timings, counts, theme selection, and titles |
| `src/entry/spritePainter.ts` | Procedural watercolour/gouache sprites (Rosette, Poppy, Pom-Pom), paper grain, drop shadow, pre-blurred mips (0px / 3px / 7px), and heart-shaped bow |
| `src/entry/flowerEngine.ts` | Framework-free golden-angle spiral layout, colour-neighbour spacing, entrance/breathing/reveal simulation, `destination-out` feathered curtain seam, and adaptive performance guard |
| `src/entry/useIntroPlayed.ts` | `sessionStorage`-backed repeat-visit tracking and replay trigger |
| `src/entry/FlowerWallIntro.tsx` | Fixed full-viewport `<canvas>` overlay, keyboard-accessible Skip button, `aria-live` announcement, resize/visibility handling, and clean unmount |

---

## Where Screen 1 & Scrapbook Content Live

- **All personalizable text, dates, photos, notes, and toggles**: [`src/config/birthdayConfig.ts`](src/config/birthdayConfig.ts)
- **Screen 1 (Birthday Card & Live IST Countdown)**: [`src/components/screens/Screen1Card.tsx`](src/components/screens/Screen1Card.tsx)
- **Cherry-Blossom Prologue (Screen 0, toggleable via `enableFlowerGame`)**: [`src/components/screens/PrologueBranchStage.tsx`](src/components/screens/PrologueBranchStage.tsx)
- **Screens 2–10**: [`src/components/screens/`](src/components/screens/)
- **Settings / Preferences modal (including "Replay intro")**: [`src/components/CreatorEditorModal.tsx`](src/components/CreatorEditorModal.tsx)
# moonbirth
