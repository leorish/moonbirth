# Magical Cherry-Blossom Branch & Flower Companion Integration

This plan upgrades Prachi's existing 10-screen 16th birthday scrapbook by adding an interactive dark-ground cherry-blossom prologue, an emotionally expressive floating **Flower Companion**, and rich optional mini-games—creating ~30 minutes of voluntary, zero-friction exploration while preserving every existing screen and interaction.

## User Review & Critical Decisions

> [!IMPORTANT]
> Your confirmed preferences from Phase 1 guide every architectural choice below and override any conflicting defaults.

- **Confirmed Decision 1 — Interactive Prologue + Optional Skip & Replay**: The experience opens on an interactive **Cherry-Blossom Prologue** ("The Flower That Was Waiting for Prachi") before Screen 1, featuring an always-visible **Skip Intro** button to jump straight to Screen 1, a **Replay Flower Intro** option, and automatic local remembrance on return visits with a **"Welcome back, Prachi 🤍"** resume/restart banner.
- **Confirmed Decision 2 — Natural Botanical Look with Reaction-Only Expressions**: By default, both the branch blossoms and the floating Flower Companion maintain a refined, realistic pale-pink/white cherry-blossom aesthetic with golden stamen centers and warm light particles. Subtle, delicate animated eyes and smiles appear **only briefly during emotional reactions** (`Happy`, `Shy`, `Laughing`, `Surprised`, `Dramatic`, `Excited`, `Emotional`, `Sleeping`) and vanish afterward, with a **Cute Expressions On/Off** toggle in both companion controls and Scrapbook Preferences.
- **Confirmed Decision 3 — Full 30-Minute Interactive Suite Preserving All 10 Screens**: All existing 10 scrapbook screens remain intact in their core sequence and functionality. New interactive features—the 16-bud blooming branch, Help Me Bloom mini-game, Floating Companion with 15–20 mini-conversations and Secrets 1–4, Two Truths and a Silly Lie, Interactive Butterfly, Funny Sticker Reactions, Hidden Hearts with hints, and the fully bloomed branch Finale return—seamlessly layer onto and enrich the existing journey.

---

## 1. Overview & Core Concept

- **Emotional Story Arc**: Prachi meets a lone cherry-blossom branch waiting in warm darkness against deep burgundy shadows. As she talks to it, waters it, compliments it, tickles it, and opens its 16 buds, the branch blooms into a heart silhouette and unfolds a wax-sealed envelope revealing the Screen 1 Birthday Card. One blossom gently detaches to become her floating **Flower Companion** across Screens 1–10—celebrating her discoveries without ever obstructing content or nagging her—before returning to the fully blossomed cherry-blossom branch at the Birthday Cake & Finale.
- **Target Audience & Pacing**: Built for Prachi (turning 16 on 9 December 2026 IST, signed by *low budget eiffel tower*) on smartphones (`360px`–`430px`) as well as tablets and `16:9` desktops. Nothing gates progress: every mini-game has a skip or instant-continue path, all dialogues are dismissible, and music/motion obey browser autoplay and accessibility settings.

---

## 2. User Experience & Visual Design

### Key User Flows

1. **Return Visit Recovery (When Progress Exists)**:
   - On reload after any progress, a clean vintage banner/card offers **"Welcome back, Prachi 🤍"** with **Continue My Story** (resuming screen, opened buds, and unlocked secrets) and **Start From the Beginning** (plus a direct jump to Screen 1 if the intro was already completed).
2. **Prologue — The Flower That Was Waiting for Prachi (Screen 0)**:
   - Persistent top-right **Skip Intro ➜** control (`min-h-[44px]`) jumps straight to Screen 1 at any instant.
   - Deep black-to-burgundy velvet canvas with subtle drifting golden pollen sparks and an organic curved cherry-blossom brown stem sprouting upward with 16 numbered/placed pink flower buds (`DORMANT` → `WAKING` → `OPENING` → `BLOOMED` → `REACTING`).
   - **Greeting & Branching Humor**: Handwritten prompt *"Excuse me... are you Prachi? 👀"* with **Yes, that's me** and **Nope, wrong person** (*"Hmm... suspicious"* → **Okay fine, I'm Prachi** / **I'm her secret twin** → *"Interesting. Does your twin also deserve 16 birthday surprises?"*, never trapping the user).
   - **Help Me Bloom Mini-Game**: Three paper action cards (`Water Me` with animated vintage watering can + falling droplets growing the branch, `Compliment Me` with 3 funny replies including *"You're cute, but Prachi is cuter"*, and `Tickle Me` supporting both touch rubbing/tapping on the stem and an accessible **Tap to Tickle** button). Continuing is unlocked after any interaction.
   - **16 Secret Blossoms**: Each bud unfolds a multi-stage 0.8s–1.8s blossom animation, soft botanical chime, sparkle burst, and bespoke mini-surprise (compliment, birthday joke, animated heart, secret note, styled photo placeholder card, playful question, locket peek, butterfly visit, gift box, voice-note invite, etc.)—with generous invisible `44px × 44px` touch hitboxes around each bud plus an optional accessible quick-picker strip for keyboard users.
   - **Heart Silhouette & Card Reveal**: Once explored (or via the quick **Open Birthday Card** affordance), the blossoms drift into a subtle heart framing, a golden-pink blossom highlights a tiny wax-sealed envelope (*"For Prachi. Open with a smile."*), and tapping it transitions smoothly into Screen 1 while detaching a single blossom into the persistent companion spot.
3. **10-Screen Scrapbook + Embedded Extras + Companion Guidance**:
   - **Screen 1 (Birthday Card)**: Companion settles gently beside/above bottom controls, cheers *"FINALLY! The birthday girl is here!"*, leaves the countdown and scalloped card completely clear.
   - **Screen 2 (Love Letter) & Screen 3 (Surprise & Lockets)**: Reacts to envelope unfolding, hidden heart secret, and becomes shy when the silver Her/Me lockets open. Screen 2 also integrates an optional **Find the Hidden Heart** helper toggle with a **Show Hint** cue so secrets remain solvable on mobile.
   - **Screen 4 (Playful Question) & Screen 5 (Chibi Reunion)**: Companion chuckles at dodging `NO` and bounces joyfully during **One More Hug**.
   - **Screen 6 (These Are For You) & Screen 7 (Our Memories)**: Celebrates camera/gramophone/music-box/16-reasons jar discoveries; Screen 7 adds an optional **Two Truths and a Silly Lie** vintage card overlay/drawer and clickable **Sticker Reactions** (*Dramatic flower*, *Blushing heart*, *Sleepy moon*, *Excited star*, *Smiling envelope*).
   - **Screen 8 (Bouquet) & Screen 9 (Photo Booth)**: Jokes about being replaced by a whole bouquet, offers a flutter-by **Interactive Sparkle Butterfly** that hops between blossoms and unlocks a secret note after 3 taps, and poses playfully beside Screen 9's photo strip without overlapping any frame.
   - **Screen 10 (Song, Cake & Finale)**: Reacts to the 16 candles (*"WAIT. Sixteen candles? That's a lot of responsibility."*), pauses background audio cleanly for YouTube playback, and opens the full **Celebratory Finale** where the **fully bloomed cherry-blossom branch returns** around the celebration card with slow falling petals and the closing dialogue (*"Well... look at us... Some people just make everything bloom. Happy 16th Birthday, Prachi. 🤍"* and *"Made with love, by low budget eiffel tower"*), plus **Keep This Forever** PNG export and **Replay** (including **Replay Flower Intro**).
4. **Interactive Companion Bubble & Secrets 1–4**:
   - Tapping the Flower Companion opens a sleek vintage cream speech bubble anchored clear of bottom navigation, offering one of **15–20 branching mini-conversations** (e.g., *"Prachi, can I tell you a secret?"* → **Tell me!** / **Only if it's good**), dismissible at any time via close button or `Escape`.
   - **Secret 1 (Tickle)**: 3 rapid taps trigger stem wiggle + *"STOPPP, I'm ticklish!"* (throttled to avoid overload).
   - **Secret 2 (Compliment)**: Inline **Compliment the Flower** choice menu (*"You're very pretty."* / *"You're a little dramatic."* / *"Prachi is prettier."*).
   - **Secret 3 (Give Some Love)**: 3-heart bloom meter that triggers a full golden bloom burst and secret compliment.
   - **Secret 4 (Secret Discovery)**: Celebrates every hidden Easter egg found across the scrapbook.
   - **Visibility & Preference Controls**: Companion includes quick **Hide Companion** / restore chip, **Mute**, and **Cute Expressions On/Off** controls remembered for the session/storage.

### Visual Identity, Ergonomics & Motion Discipline

- **Palette & Typography**: Strictly maintains `--bg-deep: #120508`, `--burgundy: #5c0f1e`, `--crimson: #8b1a2b`, `--paper: #e8dcc4`, `--blush: #e8a7b5`, `--gold: #c9a45c`, `--text-light: #f3e6e0`, with the existing `Great Vibes`, `Playfair Display`, `Special Elite`, and `Caveat` pairing.
- **Botanical Fidelity**: Layered five-petal translucent cherry-blossom paths with notched cherry-blossom tips, soft pink outer shading, cream-white petal blush veins, and golden dot stamens—rendered with organic asymmetry and subtle joint-based stem sway.
- **Mobile Touch & Spatial Guardrails**:
  - All fixed bars/companion docks obey the `<15%` viewport footprint rule, safe-area bottom insets, and `min-h-[44px] min-w-[44px]` touch hitboxes.
  - Floating companion positions in the lower-right safe margin **above** Back/Next/CTA zones on mobile (or minimizes smoothly to a compact 44px blossom tab) and rests cleanly to the side on `lg:` 16:9 desktops.
  - All animations animate `transform`, `opacity`, and `filter` only, pause offscreen/`document.hidden` canvas effects, honor `prefers-reduced-motion` + the user's **Reduced Motion** preference, and use gentle Web Audio synthesis chimes (water droplet plinks, petal chime, sparkle ping, envelope rustle tone, cake chime) respecting mute state and pausing cleanly for voice notes / YouTube.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1: Layered Botanical SVG + Motion over Heavy 3D WebGL**
  - *Chosen Approach*: Author the `MagicalBloomingBranch`, 16 independent buds, `CherryBlossomSvg`, and optional subtle facial reaction overlay as memoized layered SVGs driven by Motion spring/keyframe transforms.
  - *Why*: Guarantees crisp vector petals at every DPI, instant bundle loading on low-end mobile devices, effortless hit-testing for 16 individual buds + accessible keyboard buttons, zero WebGL context loss, and easy reduced-motion degradation.
  - *Alternatives Considered*: Three.js 3D branch—unnecessary complexity and higher GPU memory overhead on mobile Safari alongside existing canvas petals and scratch-card canvases.
- **Decision 2: Event-Driven Context Provider (`FlowerCompanionProvider`) with Cooldown Queue**
  - *Chosen Approach*: Centralize companion state, reaction history, recent dialogue ID tracking, inactivity sleep timer (quiet sleeping expression with no nagging popups), and `triggerFlowerReaction(event, payload?)` inside a dedicated React context synced cleanly with `ConfigContext`.
  - *Why*: Any of the 10 screens or prologue can emit domain events (`ENVELOPE_OPENED`, `LOCKET_OPENED`, `PHOTO_VIEWED`, `JAR_NOTE_OPENED`, `BOUQUET_COMPLETED`, `CANDLES_BLOWN`, etc.) with 3+ rotating non-repeating lines per event, anti-spam cooldowns, and suppression during active YouTube/voice playback.
- **Decision 3: Honest Local Personalization Without False Publishing Claims**
  - *Chosen Approach*: Expand the single typed `BirthdayConfig` + `validateAndMergeConfig` + Customizer modal to include all new flower dialogue, 16 bud surprises, Two Truths rounds, cute-expression toggle, and feature flags, persisted in browser `localStorage` with JSON import/export and explicit UI labeling that browser edits are local until exported into code.

---

## 4. Technical Architecture & Data Strategy

### System & Component Architecture

```
┌────────────────────────────────────────────────────────────────────────────┐
│                              Application Root                              │
│  ConfigProvider (config, story progress, sound & motion preferences)       │
│  └── FlowerCompanionProvider (reaction queue, memory, cooldown, sleep)     │
└──────────────────────────────────┬─────────────────────────────────────────┘
                                   │
         ┌─────────────────────────┼─────────────────────────┐
         ▼                         ▼                         ▼
┌─────────────────┐      ┌───────────────────┐     ┌─────────────────────────┐
│ Persistent HUD  │      │   Stage Router    │     │  FlowerCompanion Dock   │
│ • 10 Hearts     │      │                   │     │ • FlowerCharacter (SVG  │
│ • Settings      │      │ [Prologue Stage]  │     │   petals + temp face)   │
│ • Mute / Audio  │      │ MagicalBlooming-  │     │ • FlowerSpeechBubble    │
│ • Replay Intro  │      │ Branch (16 Buds,  │     │   (mini-chats, choices, │
└─────────────────┘      │ Help Me Bloom,    │     │   Secrets 1-4, dismiss) │
                         │ Envelope Reveal)  │     │ • Hide / Expressions    │
                         │         │         │     │   toggle controls       │
                         │         ▼         │     └─────────────────────────┘
                         │ [Screens 1 - 10]  │                 ▲
                         │ Triggers events ──┼─────────────────┘
                         │ • Screen 1-10 +   │
                         │   Two Truths,     │
                         │   Butterfly,      │
                         │   Stickers,       │
                         │   Finale Branch   │
                         └───────────────────┘
```

### Data Model & State Architecture

- **Extended Typed Configuration (`BirthdayConfig`)**:
  - Preserves `girlName: "Prachi"`, `birthday: "2026-12-09T00:00:00"`, `birthdayTimezone: "Asia/Kolkata"`, `yourName: "low budget eiffel tower"`, and all existing keys (`letterText`, `postcardQuote`, `photos`, `reasons16`, `bouquetMessages`, `youtubeId`, etc.).
  - Adds typed configuration fields: `flowerDialogue` (keyed by event enum with 3+ lines each), `flowerMiniConversations` (16–20 branching nodes with choice outcomes & optional sticker/secret reveals), `flowerCompliments`, `flowerSecrets`, `flowerBloomMessages` (16 distinct bud surprises), `twoTruthsRounds`, and feature flags (`enableFlowerCompanion`, `enableFlowerGame`, `enableHiddenHearts`, `enableProgressSaving`, `enableReducedMotion`, `enableCuteExpressions`).
- **Per-Bud State Model**: Each of the 16 buds tracks `id`, `anchorPosition` (`x`, `y`), `branchAngle`, `scale`, `bloomState` (`DORMANT | WAKING | OPENING | BLOOMED | REACTING`), `bloomProgress`, `surpriseType`, `unlockedMessage`, and `interactionCount`.
- **Companion State & Persistence (`localStorage`)**:
  - Tracks `introCompleted`, `openedBudIds` (0–15), `bloomGameActions` (`watered`, `complimented`, `tickled`), `flowerTapCount`, `loveHeartsFilled` (0–3), `butterflyTaps`, `twoTruthsSolved`, `companionHidden`, `cuteExpressionsEnabled`, `recentDialogueIds` (ring buffer preventing repetition), `mood` (`idle | happy | shy | surprised | laughing | dramatic | excited | sleeping | emotional`), and `activeConversation`.
- **Audio & Sound Effects Expansion**:
  - Extends `AudioController` cleanly with lightweight Web Audio tones for water droplets, flower bloom shimmer, soft click, camera shutter click, and celebration chime, while ducking/pausing immediately whenever the Gramophone voice player or Screen 10 YouTube player becomes active.
- **Verification Plan**:
  - Extend unit tests (`tests/scrapbook.test.ts`) to cover `FlowerDialogueEngine` non-repetition, bud state progression, `Two Truths` config validation, and extended `validateAndMergeConfig`.
  - Extend end-to-end Playwright suite (`tests/e2e-verify.mjs`) to validate the Cherry-Blossom Prologue (Skip Intro + full greeting + Water/Compliment/Tickle + 16 buds + heart formation envelope transition), Resume Banner recovery, Companion tap/choices/hide/cute-expressions toggle, Two Truths & Butterfly & Sticker reactions, Screens 1–10 regression, Finale fully bloomed branch return, and mobile (`360×640`, `390×844`, `430×932`), tablet (`768×1024`), and desktop (`1440×900`) viewports with zero console/page errors and zero horizontal overflow, alongside `vite build` and `tsc --noEmit`.
