// ============================================================================
// CENTRALIZED CINEMATIC AUDIO CONTROLLER
// ============================================================================
// Manages Prachi's two-song soundtrack:
//   - English: "Say Yes to Heaven" — Lana Del Rey (/audio/say-yes-to-heaven.mp3)
//   - Hindi:   "Raabta" — Arijit Singh (/audio/raabta.mp3)
// Plus Web Audio UI chimes, the preserved Antique Music Box preview, voice
// message priority, finale video priority, smooth race-free crossfades, and
// strict user-gesture autoplay compliance.
// ============================================================================

export type TrackId = "english" | "hindi";
export type MusicMode = "FOLLOW_STORY" | "ENGLISH_ONLY" | "HINDI_ONLY" | "QUIET";
export type PlaybackStatus =
  | "idle"
  | "loading"
  | "playing"
  | "paused"
  | "ended"
  | "blocked"
  | "error";

export interface TrackMetadata {
  id: TrackId;
  title: string;
  artist: string;
  subtitle: string;
  src: string;
}

export const STORY_TRACKS: Record<TrackId, TrackMetadata> = {
  english: {
    id: "english",
    title: "Say Yes to Heaven",
    artist: "Lana Del Rey",
    subtitle: "Magical English Soundtrack",
    src: "/audio/say-yes-to-heaven.mp3",
  },
  hindi: {
    id: "hindi",
    title: "Raabta",
    artist: "Arijit Singh",
    subtitle: "Memories & Gramophone Soundtrack",
    src: "/audio/raabta.mp3",
  },
};

export interface AudioEngineSnapshot {
  musicEnabled: boolean;
  hasChosenOpeningAudio: boolean;
  activeTrack: TrackId | null;
  playbackStatus: PlaybackStatus;
  /** User-controlled volume multiplier (0..1). */
  musicVolume: number;
  userMuted: boolean;
  selectedMusicMode: MusicMode;
  englishPlaybackPosition: number;
  hindiPlaybackPosition: number;
  activeTrackCurrentTime: number;
  activeTrackDuration: number;
  activeVoiceMessage: boolean;
  activeVideo: boolean;
  crossfadeInProgress: boolean;
  autoplayBlocked: boolean;
  errorTrack: TrackId | null;
}

/**
 * Pure story-map resolver: determines which track and relative level a screen
 * requests in FOLLOW_STORY mode.
 */
export function resolveStoryTrackForScreen(
  screen: number,
  currentTrack: TrackId | null
): { track: TrackId; levelScale: number } {
  if (screen === 7) {
    return { track: "hindi", levelScale: 0.25 };
  }
  if (screen === 6) {
    // On Screen 6, keep Raabta if opened in Gramophone, otherwise continue English gently
    return { track: currentTrack === "hindi" ? "hindi" : "english", levelScale: 0.22 };
  }
  if (screen === 2) {
    // Gently duck English music while reading the birthday love letter
    return { track: "english", levelScale: 0.14 };
  }
  if (screen === 10) {
    // Soft romantic level during the finale
    return { track: "english", levelScale: 0.15 };
  }
  // Prologue (0), Screens 1, 3, 4, 5, 8, 9
  return { track: "english", levelScale: 0.22 };
}

// Original gentle celebratory arpeggio for the Antique Music Box preview
const MUSIC_BOX_ARPEGGIO: Array<{ freq: number; duration: number }> = [
  { freq: 523.25, duration: 0.32 },
  { freq: 659.25, duration: 0.32 },
  { freq: 783.99, duration: 0.48 },
  { freq: 659.25, duration: 0.32 },
  { freq: 698.46, duration: 0.45 },
  { freq: 587.33, duration: 0.45 },
  { freq: 523.25, duration: 0.9 },
  { freq: 440.0, duration: 0.32 },
  { freq: 523.25, duration: 0.32 },
  { freq: 659.25, duration: 0.55 },
  { freq: 587.33, duration: 0.45 },
  { freq: 523.25, duration: 1.1 },
];

const AUDIO_PREFS_STORAGE_KEY = "prachi_two_song_audio_prefs_v1";

export function triggerGentleHaptic(ms = 12): void {
  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(ms);
    }
  } catch {
    // Ignore unsupported platforms
  }
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

class AudioController {
  private ctx: AudioContext | null = null;
  private tracks: Record<TrackId, HTMLAudioElement | null> = {
    english: null,
    hindi: null,
  };
  private listeners = new Set<() => void>();

  // Core audio state
  private musicEnabled = false;
  private hasChosenOpeningAudio = false;
  private activeTrack: TrackId | null = null;
  private playbackStatus: PlaybackStatus = "idle";
  private musicVolume = 1.0; // Master scalar (multiplies track target level 0.14..0.30)
  private trackBaseLevel = 0.22; // Scene-appropriate natural level (0.20-0.30)
  private userMuted = false;
  private userPaused = false;
  private selectedMusicMode: MusicMode = "FOLLOW_STORY";
  private currentScreen = 0;

  // Stored playback positions so returning to English/Hindi resumes seamlessly
  private englishPlaybackPosition = 0;
  private hindiPlaybackPosition = 0;
  private activeTrackCurrentTime = 0;
  private activeTrackDuration = 0;

  // Interruptions & priority flags
  private activeVoiceMessage = false;
  private activeVideo = false;
  private activeMusicBoxPreview = false;
  private tabHidden = false;
  private gramophoneFeatured = false;
  private autoplayBlocked = false;
  private errorTrack: TrackId | null = null;

  // Crossfade coordination (race-free via monotonic token)
  private crossfadeInProgress = false;
  private fadeRafId: number | null = null;
  private transitionToken = 0;
  private visibilityBound = false;
  private cachedSnapshot: AudioEngineSnapshot | null = null;

  constructor() {
    this.loadSavedPrefs();
  }

  // --------------------------------------------------------------------------
  // Observable Subscription (for React useSyncExternalStore / hooks)
  // --------------------------------------------------------------------------

  public subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private emit(): void {
    this.cachedSnapshot = null;
    this.listeners.forEach((fn) => fn());
  }

  public getSnapshot = (): AudioEngineSnapshot => {
    if (!this.cachedSnapshot) {
      this.cachedSnapshot = {
        musicEnabled: this.musicEnabled,
        hasChosenOpeningAudio: this.hasChosenOpeningAudio,
        activeTrack: this.activeTrack,
        playbackStatus: this.playbackStatus,
        musicVolume: this.musicVolume,
        userMuted: this.userMuted,
        selectedMusicMode: this.selectedMusicMode,
        englishPlaybackPosition: this.englishPlaybackPosition,
        hindiPlaybackPosition: this.hindiPlaybackPosition,
        activeTrackCurrentTime: this.activeTrackCurrentTime,
        activeTrackDuration: this.activeTrackDuration,
        activeVoiceMessage: this.activeVoiceMessage,
        activeVideo: this.activeVideo,
        crossfadeInProgress: this.crossfadeInProgress,
        autoplayBlocked: this.autoplayBlocked,
        errorTrack: this.errorTrack,
      };
    }
    return this.cachedSnapshot;
  };

  // --------------------------------------------------------------------------
  // Persistence (Preferences only — never assumes autoplay permission)
  // --------------------------------------------------------------------------

  private loadSavedPrefs(): void {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(AUDIO_PREFS_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<{
        musicVolume: number;
        selectedMusicMode: MusicMode;
      }>;
      if (typeof parsed.musicVolume === "number" && Number.isFinite(parsed.musicVolume)) {
        this.musicVolume = clamp(parsed.musicVolume, 0, 1);
      }
      if (
        parsed.selectedMusicMode === "FOLLOW_STORY" ||
        parsed.selectedMusicMode === "ENGLISH_ONLY" ||
        parsed.selectedMusicMode === "HINDI_ONLY" ||
        parsed.selectedMusicMode === "QUIET"
      ) {
        this.selectedMusicMode = parsed.selectedMusicMode;
      }
    } catch {
      // Ignore corrupted local preferences
    }
  }

  private savePrefs(): void {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(
        AUDIO_PREFS_STORAGE_KEY,
        JSON.stringify({
          musicVolume: this.musicVolume,
          selectedMusicMode: this.selectedMusicMode,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }

  // --------------------------------------------------------------------------
  // Persistent HTMLAudioElement Creation (Lazy, Reused, Zero Duplication)
  // --------------------------------------------------------------------------

  private ensureTrackElement(id: TrackId): HTMLAudioElement | null {
    if (typeof window === "undefined" || typeof Audio === "undefined") return null;
    if (this.tracks[id]) return this.tracks[id];

    const meta = STORY_TRACKS[id];
    const el = new Audio(meta.src);
    el.preload = "metadata";
    // English loops softly as background; Raabta loops during Screen 7 unless featured in Gramophone
    el.loop = id === "english";
    el.volume = 0;

    el.addEventListener("loadedmetadata", () => {
      if (this.activeTrack === id && Number.isFinite(el.duration)) {
        this.activeTrackDuration = el.duration;
        this.emit();
      }
    });

    el.addEventListener("timeupdate", () => {
      if (id === "english") {
        this.englishPlaybackPosition = el.currentTime;
      } else {
        this.hindiPlaybackPosition = el.currentTime;
      }
      if (this.activeTrack === id) {
        this.activeTrackCurrentTime = el.currentTime;
        if (Number.isFinite(el.duration)) {
          this.activeTrackDuration = el.duration;
        }
        this.emit();
      }
    });

    el.addEventListener("playing", () => {
      if (this.activeTrack === id) {
        this.autoplayBlocked = false;
        this.errorTrack = null;
        this.playbackStatus = "playing";
        this.emit();
      }
    });

    el.addEventListener("waiting", () => {
      if (this.activeTrack === id && !el.paused) {
        this.playbackStatus = "loading";
        this.emit();
      }
    });

    el.addEventListener("pause", () => {
      if (this.activeTrack === id && !this.crossfadeInProgress) {
        if (this.playbackStatus !== "ended" && this.playbackStatus !== "error") {
          this.playbackStatus = "paused";
          this.emit();
        }
      }
    });

    el.addEventListener("ended", () => {
      if (this.activeTrack === id) {
        if (id === "hindi" && this.gramophoneFeatured) {
          // Gramophone spec: stop rotation, show Replay, do NOT trigger another song unexpectedly
          this.playbackStatus = "ended";
          this.hindiPlaybackPosition = 0;
          this.activeTrackCurrentTime = el.duration || 0;
          this.emit();
        } else if (id === "hindi" && !this.gramophoneFeatured && this.shouldPlayMusic()) {
          // On Screen 7 background gallery, loop Raabta gently
          el.currentTime = 0;
          el.play().catch(() => {});
        }
      }
    });

    el.addEventListener("error", () => {
      if (this.activeTrack === id) {
        this.errorTrack = id;
        this.playbackStatus = "error";
        this.crossfadeInProgress = false;
        this.emit();
      }
    });

    this.tracks[id] = el;
    return el;
  }

  private bindVisibilityListener(): void {
    if (this.visibilityBound || typeof document === "undefined") return;
    this.visibilityBound = true;
    document.addEventListener("visibilitychange", this.handleVisibilityChange);
  }

  private handleVisibilityChange = (): void => {
    this.tabHidden = document.hidden;
    if (this.tabHidden) {
      this.pauseAllMediaQuietly();
    } else if (this.shouldPlayMusic() && this.activeTrack) {
      this.resumeActiveTrack();
    }
  };

  private getEffectiveVolume(baseLevel = this.trackBaseLevel): number {
    if (this.userMuted || this.selectedMusicMode === "QUIET") return 0;
    return clamp(baseLevel * this.musicVolume, 0, 1);
  }

  private shouldPlayMusic(): boolean {
    return (
      this.musicEnabled &&
      !this.userMuted &&
      !this.userPaused &&
      this.selectedMusicMode !== "QUIET" &&
      !this.activeVoiceMessage &&
      !this.activeVideo &&
      !this.activeMusicBoxPreview &&
      !this.tabHidden
    );
  }

  // --------------------------------------------------------------------------
  // Race-Free Smooth Crossfade Engine
  // --------------------------------------------------------------------------

  private cancelActiveFade(): void {
    if (this.fadeRafId !== null) {
      window.cancelAnimationFrame(this.fadeRafId);
      this.fadeRafId = null;
    }
    this.crossfadeInProgress = false;
  }

  private pauseAllMediaQuietly(): void {
    this.cancelActiveFade();
    (["english", "hindi"] as TrackId[]).forEach((id) => {
      const el = this.tracks[id];
      if (el && !el.paused) {
        if (id === "english") this.englishPlaybackPosition = el.currentTime;
        else this.hindiPlaybackPosition = el.currentTime;
        el.pause();
      }
    });
  }

  private fadeTrackVolume(
    incoming: HTMLAudioElement,
    incomingTarget: number,
    outgoing: HTMLAudioElement | null,
    outgoingId: TrackId | null,
    durationMs: number,
    token: number
  ): void {
    this.cancelActiveFade();
    const startIncomingVol = incoming.volume;
    const startOutgoingVol = outgoing ? outgoing.volume : 0;

    if (durationMs <= 16 || typeof window === "undefined") {
      incoming.volume = incomingTarget;
      if (outgoing) {
        outgoing.volume = 0;
        if (!outgoing.paused) {
          if (outgoingId === "english") this.englishPlaybackPosition = outgoing.currentTime;
          else if (outgoingId === "hindi") this.hindiPlaybackPosition = outgoing.currentTime;
          outgoing.pause();
        }
      }
      this.crossfadeInProgress = false;
      this.emit();
      return;
    }

    this.crossfadeInProgress = Boolean(outgoing && !outgoing.paused);
    this.emit();

    const startTime = performance.now();

    const step = (now: number) => {
      if (token !== this.transitionToken) return;

      const t = clamp((now - startTime) / durationMs, 0, 1);
      // Smooth sine ease-in-out prevents clicking/popping
      const eased = 0.5 - 0.5 * Math.cos(Math.PI * t);

      incoming.volume = clamp(
        startIncomingVol + (incomingTarget - startIncomingVol) * eased,
        0,
        1
      );

      if (outgoing) {
        outgoing.volume = clamp(startOutgoingVol * (1 - eased), 0, 1);
      }

      if (t < 1) {
        this.fadeRafId = window.requestAnimationFrame(step);
      } else {
        this.fadeRafId = null;
        this.crossfadeInProgress = false;
        if (outgoing && !outgoing.paused) {
          if (outgoingId === "english") this.englishPlaybackPosition = outgoing.currentTime;
          else if (outgoingId === "hindi") this.hindiPlaybackPosition = outgoing.currentTime;
          outgoing.pause();
        }
        this.emit();
      }
    };

    this.fadeRafId = window.requestAnimationFrame(step);
  }

  /**
   * Transitions cleanly to `targetTrack` with an optional smooth crossfade.
   * Never creates overlapping tracks and safely handles rejected play() promises.
   */
  public async transitionToTrack(
    targetTrack: TrackId,
    options?: {
      restart?: boolean;
      fadeDurationMs?: number;
      baseLevel?: number;
      fromUserGesture?: boolean;
    }
  ): Promise<boolean> {
    this.bindVisibilityListener();

    const fadeMs = options?.fadeDurationMs ?? 1700;
    const baseLevel = options?.baseLevel ?? this.trackBaseLevel;
    this.trackBaseLevel = baseLevel;

    if (options?.fromUserGesture) {
      this.musicEnabled = true;
      this.hasChosenOpeningAudio = true;
      this.userPaused = false;
      if (this.selectedMusicMode === "QUIET") {
        this.selectedMusicMode = "FOLLOW_STORY";
      }
      this.userMuted = false;
    }

    const token = ++this.transitionToken;
    const incoming = this.ensureTrackElement(targetTrack);
    if (!incoming) return false;

    const otherId: TrackId = targetTrack === "english" ? "hindi" : "english";
    const outgoing = this.tracks[otherId];

    // If same track is already active and playing, just ramp volume gently (unless restart requested)
    if (this.activeTrack === targetTrack && !incoming.paused && !options?.restart) {
      const targetVol = this.getEffectiveVolume(baseLevel);
      this.fadeTrackVolume(incoming, targetVol, outgoing, otherId, Math.min(fadeMs, 900), token);
      return true;
    }

    this.activeTrack = targetTrack;
    this.errorTrack = null;

    // Restore stored position or start from 0:00 if requested (e.g., Gramophone opening Raabta)
    if (options?.restart) {
      incoming.currentTime = 0;
      if (targetTrack === "english") this.englishPlaybackPosition = 0;
      else this.hindiPlaybackPosition = 0;
    } else {
      const savedPos =
        targetTrack === "english" ? this.englishPlaybackPosition : this.hindiPlaybackPosition;
      if (savedPos > 0 && Math.abs(incoming.currentTime - savedPos) > 0.5) {
        try {
          incoming.currentTime = savedPos;
        } catch {
          // Ignore seek before metadata ready
        }
      }
    }

    this.activeTrackCurrentTime = incoming.currentTime;
    this.activeTrackDuration = Number.isFinite(incoming.duration) ? incoming.duration : 0;

    if (!this.shouldPlayMusic()) {
      this.pauseAllMediaQuietly();
      this.playbackStatus = "paused";
      this.emit();
      return false;
    }

    // Begin incoming softly at 0 volume so fade-in is silky
    if (incoming.paused) {
      incoming.volume = 0;
    }
    this.playbackStatus = "loading";
    this.emit();

    try {
      await incoming.play();
      if (token !== this.transitionToken) {
        // Superseded by a newer navigation/transition request
        if (this.activeTrack !== targetTrack) {
          incoming.pause();
        }
        return false;
      }

      this.autoplayBlocked = false;
      this.playbackStatus = "playing";
      const targetVol = this.getEffectiveVolume(baseLevel);
      this.fadeTrackVolume(
        incoming,
        targetVol,
        outgoing && !outgoing.paused ? outgoing : null,
        otherId,
        fadeMs,
        token
      );
      return true;
    } catch {
      if (token !== this.transitionToken) return false;
      this.autoplayBlocked = true;
      this.playbackStatus = "blocked";
      this.crossfadeInProgress = false;
      this.emit();
      return false;
    }
  }

  // --------------------------------------------------------------------------
  // Public Story & User Actions
  // --------------------------------------------------------------------------

  /** Opening Prologue Choice: "Enter With Music ♡" (must be called inside click/tap handler). */
  public async enterWithMusic(): Promise<boolean> {
    this.hasChosenOpeningAudio = true;
    this.musicEnabled = true;
    this.userPaused = false;
    this.userMuted = false;
    if (this.selectedMusicMode === "QUIET") {
      this.selectedMusicMode = "FOLLOW_STORY";
    }
    this.savePrefs();

    const targetTrack: TrackId =
      this.selectedMusicMode === "HINDI_ONLY" ? "hindi" : "english";
    return this.transitionToTrack(targetTrack, {
      fadeDurationMs: 1800,
      baseLevel: 0.22,
      fromUserGesture: true,
    });
  }

  /** Opening Prologue Choice: "Enter Quietly". */
  public enterQuietly(): void {
    this.hasChosenOpeningAudio = true;
    this.musicEnabled = false;
    this.userPaused = true;
    this.selectedMusicMode = "QUIET";
    this.pauseAllMediaQuietly();
    this.playbackStatus = "paused";
    this.savePrefs();
    this.emit();
  }

  /**
   * Called whenever the active scrapbook screen (0..10) changes.
   * Respects FOLLOW_STORY, manual modes, mute/pause state, and Gramophone continuity.
   */
  public syncForScreen(screen: number): void {
    this.currentScreen = screen;
    if (screen !== 6) {
      this.gramophoneFeatured = false;
      if (this.tracks.hindi) {
        this.tracks.hindi.loop = screen === 7 || this.selectedMusicMode === "HINDI_ONLY";
      }
    }

    if (!this.musicEnabled || this.userPaused || this.userMuted) return;
    if (this.selectedMusicMode === "QUIET") return;
    if (this.activeVoiceMessage || this.activeVideo || this.activeMusicBoxPreview) return;

    if (this.selectedMusicMode === "ENGLISH_ONLY") {
      void this.transitionToTrack("english", {
        fadeDurationMs: 1400,
        baseLevel: screen === 2 ? 0.14 : screen === 10 ? 0.15 : 0.22,
      });
      return;
    }

    if (this.selectedMusicMode === "HINDI_ONLY") {
      void this.transitionToTrack("hindi", {
        fadeDurationMs: 1400,
        baseLevel: screen === 10 ? 0.16 : 0.26,
      });
      return;
    }

    // FOLLOW_STORY mode
    const plan = resolveStoryTrackForScreen(screen, this.activeTrack);
    void this.transitionToTrack(plan.track, {
      fadeDurationMs: 1700,
      baseLevel: plan.levelScale,
    });
  }

  /**
   * Called when Prachi opens the vintage Gramophone on Screen 6.
   * If music is enabled & in FOLLOW_STORY/HINDI_ONLY, smoothly crossfades from English into Raabta from 0:00.
   */
  public openGramophoneRaabta(autoStartIfMusicEnabled = true): void {
    this.gramophoneFeatured = true;
    const hindiEl = this.ensureTrackElement("hindi");
    if (hindiEl) {
      hindiEl.loop = false;
    }

    if (
      autoStartIfMusicEnabled &&
      this.musicEnabled &&
      !this.userMuted &&
      !this.userPaused &&
      this.selectedMusicMode !== "QUIET" &&
      this.selectedMusicMode !== "ENGLISH_ONLY"
    ) {
      void this.transitionToTrack("hindi", {
        restart: true,
        fadeDurationMs: 1750,
        baseLevel: 0.3,
      });
    } else {
      this.emit();
    }
  }

  /** Explicitly plays/replays Raabta inside the Gramophone (user gesture). */
  public async playGramophoneRaabta(restart = false): Promise<boolean> {
    this.gramophoneFeatured = true;
    const hindiEl = this.ensureTrackElement("hindi");
    if (hindiEl) {
      hindiEl.loop = false;
    }
    if (this.selectedMusicMode === "QUIET") {
      this.selectedMusicMode = "FOLLOW_STORY";
    }
    return this.transitionToTrack("hindi", {
      restart,
      fadeDurationMs: 1600,
      baseLevel: 0.3,
      fromUserGesture: true,
    });
  }

  /** Returns gracefully from Raabta back to English background music inside Gramophone. */
  public async returnToBackgroundMusic(): Promise<boolean> {
    this.gramophoneFeatured = false;
    if (this.selectedMusicMode === "HINDI_ONLY") {
      this.selectedMusicMode = "FOLLOW_STORY";
    }
    return this.transitionToTrack("english", {
      restart: false,
      fadeDurationMs: 1650,
      baseLevel: 0.22,
      fromUserGesture: true,
    });
  }

  /** Called when the Gramophone modal closes. Leaves Raabta playing seamlessly if active! */
  public closeGramophoneModal(): void {
    this.gramophoneFeatured = false;
    if (this.tracks.hindi && this.activeTrack === "hindi" && !this.tracks.hindi.paused) {
      // Gently settle to background gallery volume for smooth carry-over to Screen 7
      this.trackBaseLevel = 0.25;
      const token = ++this.transitionToken;
      this.fadeTrackVolume(
        this.tracks.hindi,
        this.getEffectiveVolume(0.25),
        null,
        null,
        700,
        token
      );
    }
  }

  /** Seeks the currently active track (e.g., Gramophone progress slider). */
  public seekActiveTrack(seconds: number): void {
    if (!this.activeTrack) return;
    const el = this.tracks[this.activeTrack];
    if (!el || !Number.isFinite(seconds)) return;
    const maxDur = Number.isFinite(el.duration) ? el.duration : seconds;
    const clamped = clamp(seconds, 0, Math.max(0, maxDur));
    el.currentTime = clamped;
    this.activeTrackCurrentTime = clamped;
    if (this.activeTrack === "english") this.englishPlaybackPosition = clamped;
    else this.hindiPlaybackPosition = clamped;
    this.emit();
  }

  /** Toggles Play / Pause for the current soundtrack. */
  public async togglePlayPause(): Promise<void> {
    if (this.playbackStatus === "playing") {
      this.userPaused = true;
      this.pauseAllMediaQuietly();
      this.playbackStatus = "paused";
      this.emit();
      return;
    }

    // Resume or start track on explicit user gesture
    this.musicEnabled = true;
    this.hasChosenOpeningAudio = true;
    this.userPaused = false;
    this.userMuted = false;
    if (this.selectedMusicMode === "QUIET") {
      this.selectedMusicMode = "FOLLOW_STORY";
      this.savePrefs();
    }

    const desired: TrackId =
      this.activeTrack ??
      (this.selectedMusicMode === "HINDI_ONLY"
        ? "hindi"
        : resolveStoryTrackForScreen(this.currentScreen, null).track);

    await this.transitionToTrack(desired, {
      restart: this.playbackStatus === "ended",
      fadeDurationMs: 700,
      baseLevel: this.gramophoneFeatured ? 0.3 : this.trackBaseLevel,
      fromUserGesture: true,
    });
  }

  public resumeActiveTrack(): void {
    if (!this.activeTrack || !this.shouldPlayMusic()) return;
    void this.transitionToTrack(this.activeTrack, {
      fadeDurationMs: 750,
      baseLevel: this.trackBaseLevel,
    });
  }

  /** Switches song mode from the persistent compact vintage music popover. */
  public setMusicMode(mode: MusicMode): void {
    this.selectedMusicMode = mode;
    this.savePrefs();

    if (mode === "QUIET") {
      this.musicEnabled = false;
      this.userPaused = true;
      this.pauseAllMediaQuietly();
      this.playbackStatus = "paused";
      this.emit();
      return;
    }

    this.musicEnabled = true;
    this.hasChosenOpeningAudio = true;
    this.userPaused = false;
    this.userMuted = false;

    if (mode === "ENGLISH_ONLY") {
      void this.transitionToTrack("english", {
        fadeDurationMs: 1400,
        baseLevel: 0.22,
        fromUserGesture: true,
      });
    } else if (mode === "HINDI_ONLY") {
      const hindiEl = this.ensureTrackElement("hindi");
      if (hindiEl) hindiEl.loop = true;
      void this.transitionToTrack("hindi", {
        fadeDurationMs: 1400,
        baseLevel: 0.26,
        fromUserGesture: true,
      });
    } else {
      // FOLLOW_STORY
      const plan = resolveStoryTrackForScreen(this.currentScreen, this.activeTrack);
      void this.transitionToTrack(plan.track, {
        fadeDurationMs: 1400,
        baseLevel: plan.levelScale,
        fromUserGesture: true,
      });
    }
  }

  public setVolume(vol: number): void {
    this.musicVolume = clamp(vol, 0, 1);
    if (this.musicVolume > 0 && this.userMuted) {
      this.userMuted = false;
    }
    this.savePrefs();

    if (this.activeTrack && !this.crossfadeInProgress) {
      const el = this.tracks[this.activeTrack];
      if (el) {
        el.volume = this.getEffectiveVolume();
      }
    }
    this.emit();
  }

  public setMuted(muted: boolean): void {
    this.userMuted = muted;
    if (muted) {
      this.cancelActiveFade();
      (["english", "hindi"] as TrackId[]).forEach((id) => {
        const el = this.tracks[id];
        if (el) el.volume = 0;
      });
    } else if (this.shouldPlayMusic() && this.activeTrack) {
      const el = this.tracks[this.activeTrack];
      if (el) {
        if (el.paused) {
          void this.transitionToTrack(this.activeTrack, {
            fadeDurationMs: 600,
            baseLevel: this.trackBaseLevel,
          });
        } else {
          el.volume = this.getEffectiveVolume();
        }
      }
    }
    this.emit();
  }

  public setPausedForVideo(paused: boolean): void {
    this.activeVideo = paused;
    if (paused) {
      this.pauseAllMediaQuietly();
      if (this.playbackStatus === "playing") this.playbackStatus = "paused";
      this.emit();
    } else if (this.shouldPlayMusic() && this.activeTrack) {
      // On Finale, gently fade back in at soft volume if music remains enabled
      void this.transitionToTrack(this.activeTrack, {
        fadeDurationMs: 1200,
        baseLevel: this.currentScreen === 10 ? 0.14 : this.trackBaseLevel,
      });
    } else {
      this.emit();
    }
  }

  public setPausedForVoice(paused: boolean): void {
    this.activeVoiceMessage = paused;
    if (paused) {
      this.pauseAllMediaQuietly();
      if (this.playbackStatus === "playing") this.playbackStatus = "paused";
      this.emit();
    } else if (this.shouldPlayMusic() && this.activeTrack) {
      void this.transitionToTrack(this.activeTrack, {
        fadeDurationMs: 1000,
        baseLevel: this.trackBaseLevel,
      });
    } else {
      this.emit();
    }
  }

  /** Backward-compatible helper retained for legacy callers. */
  public setPausedForGramophone(_paused: boolean): void {
    // Coordinated directly via openGramophoneRaabta / playGramophoneRaabta
  }

  public setBackgroundUrl(_url: string): void {
    // Local two-song soundtrack uses /audio/say-yes-to-heaven.mp3 and /audio/raabta.mp3
  }

  public startBackground(_bgMusicUrl?: string): void {
    // Respects visitor's opening choice: never forces music if they chose "Enter Quietly"
    if (this.selectedMusicMode === "QUIET" || this.userPaused) return;
    if (!this.hasChosenOpeningAudio) {
      // First explicit tap on Screen 1 when prologue was skipped or bypassed
      void this.enterWithMusic();
    } else if (this.musicEnabled && this.activeTrack && this.tracks[this.activeTrack]?.paused) {
      this.resumeActiveTrack();
    }
  }

  public isConfiguredUrl(val: string): boolean {
    return Boolean(val && val.trim() !== "" && !val.startsWith("PASTE_"));
  }

  // --------------------------------------------------------------------------
  // Preserved Subtle Web Audio UI Chimes & Antique Music Box Preview
  // --------------------------------------------------------------------------

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private playBellNote(freq: number, duration: number, volume = 0.036): void {
    if (this.userMuted || this.tabHidden) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const harmonic = ctx.createOscillator();
      const gain = ctx.createGain();
      const harmonicGain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);

      harmonic.type = "triangle";
      harmonic.frequency.setValueAtTime(freq * 2, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 1.45);

      harmonicGain.gain.setValueAtTime(0.0001, now);
      harmonicGain.gain.exponentialRampToValueAtTime(volume * 0.2, now + 0.02);
      harmonicGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.7);

      osc.connect(gain);
      harmonic.connect(harmonicGain);
      gain.connect(ctx.destination);
      harmonicGain.connect(ctx.destination);

      osc.start(now);
      harmonic.start(now);
      osc.stop(now + duration * 1.5);
      harmonic.stop(now + duration * 0.8);
    } catch {
      // Never crash on Web Audio restrictions
    }
  }

  public playSoftChime(): void {
    if (this.userMuted || this.tabHidden || !this.musicEnabled) return;
    this.playBellNote(659.25, 0.25, 0.042);
    window.setTimeout(() => this.playBellNote(880, 0.35, 0.036), 110);
  }

  public playBloomSound(): void {
    if (this.userMuted || this.tabHidden) return;
    this.playBellNote(523.25, 0.22, 0.034);
    window.setTimeout(() => this.playBellNote(659.25, 0.24, 0.032), 85);
    window.setTimeout(() => this.playBellNote(783.99, 0.32, 0.03), 175);
  }

  public playWaterDropletSound(): void {
    if (this.userMuted || this.tabHidden) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      [480, 640, 790].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.075);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.38, now + idx * 0.075 + 0.085);

        gain.gain.setValueAtTime(0.0001, now + idx * 0.075);
        gain.gain.exponentialRampToValueAtTime(0.035, now + idx * 0.075 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.075 + 0.14);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.075);
        osc.stop(now + idx * 0.075 + 0.15);
      });
    } catch {
      // Ignore safely
    }
  }

  public playSparkleSound(): void {
    if (this.userMuted || this.tabHidden) return;
    [880, 1174.66, 1318.51, 1567.98].forEach((freq, i) => {
      window.setTimeout(() => this.playBellNote(freq, 0.24, 0.025), i * 65);
    });
  }

  public playCameraShutterSound(): void {
    if (this.userMuted || this.tabHidden) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const bufferSize = Math.floor(ctx.sampleRate * 0.045);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 1800;

      const gain = ctx.createGain();
      gain.gain.value = 0.08;

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start();
    } catch {
      // Ignore safely
    }
  }

  public playPaperRustle(): void {
    if (this.userMuted || this.tabHidden) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const bufferSize = Math.floor(ctx.sampleRate * 0.12);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI) * 0.4;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "highpass";
      filter.frequency.value = 2200;
      const gain = ctx.createGain();
      gain.gain.value = 0.03;
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start();
    } catch {
      // Ignore safely
    }
  }

  public playCandleBlowSound(): void {
    if (this.userMuted || this.tabHidden) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const bufferSize = Math.floor(ctx.sampleRate * 0.42);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        const env = Math.sin((i / bufferSize) * Math.PI);
        data[i] = (Math.random() * 2 - 1) * env;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 650;

      const gain = ctx.createGain();
      gain.gain.value = 0.07;

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start();
    } catch {
      // Ignore safely
    }
  }

  /**
   * Preserved Antique Music Box preview (pauses local MP3 while winding so
   * two songs never play simultaneously, then restores cleanly).
   */
  public playMusicBoxPreview(onComplete?: () => void): () => void {
    this.activeMusicBoxPreview = true;
    this.pauseAllMediaQuietly();
    this.emit();

    const timers: number[] = [];
    let offsetMs = 0;
    MUSIC_BOX_ARPEGGIO.forEach((n) => {
      const id = window.setTimeout(() => {
        if (!this.userMuted && !this.tabHidden) {
          this.playBellNote(n.freq, n.duration, 0.055);
        }
      }, offsetMs);
      timers.push(id);
      offsetMs += n.duration * 1000;
    });

    const restoreAfterPreview = () => {
      this.activeMusicBoxPreview = false;
      if (this.shouldPlayMusic() && this.activeTrack) {
        void this.transitionToTrack(this.activeTrack, {
          fadeDurationMs: 900,
          baseLevel: this.trackBaseLevel,
        });
      } else {
        this.emit();
      }
    };

    const doneId = window.setTimeout(() => {
      restoreAfterPreview();
      onComplete?.();
    }, offsetMs + 220);
    timers.push(doneId);

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      restoreAfterPreview();
    };
  }

  public destroy(): void {
    this.cancelActiveFade();
    this.pauseAllMediaQuietly();
    (["english", "hindi"] as TrackId[]).forEach((id) => {
      const el = this.tracks[id];
      if (el) {
        el.src = "";
        this.tracks[id] = null;
      }
    });
    if (this.visibilityBound && typeof document !== "undefined") {
      document.removeEventListener("visibilitychange", this.handleVisibilityChange);
      this.visibilityBound = false;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

export const audioEngine = new AudioController();
