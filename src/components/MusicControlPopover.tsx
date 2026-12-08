import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Music, Pause, Play, Volume2, VolumeX } from "lucide-react";
import {
  audioEngine,
  AudioEngineSnapshot,
  MusicMode,
  STORY_TRACKS,
  triggerGentleHaptic,
} from "../utils/audioEngine";
import { MOTION_EASE } from "../utils/motionSystem";

export function useAudioSnapshot(): AudioEngineSnapshot {
  return useSyncExternalStore(
    audioEngine.subscribe,
    audioEngine.getSnapshot,
    audioEngine.getSnapshot
  );
}

interface MusicControlPopoverProps {
  onMutedReaction?: () => void;
}

const MODE_OPTIONS: Array<{ id: MusicMode; label: string; sub: string }> = [
  { id: "FOLLOW_STORY", label: "Follow Story", sub: "Automatic soundtrack" },
  { id: "ENGLISH_ONLY", label: "Say Yes to Heaven", sub: "Lana Del Rey" },
  { id: "HINDI_ONLY", label: "Raabta", sub: "Arijit Singh" },
  { id: "QUIET", label: "Quiet", sub: "Enjoy in silence" },
];

export const MusicControlPopover: React.FC<MusicControlPopoverProps> = ({
  onMutedReaction,
}) => {
  const snap = useAudioSnapshot();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const isPlaying = snap.playbackStatus === "playing";
  const isSilent = snap.userMuted || snap.selectedMusicMode === "QUIET" || !snap.musicEnabled;
  const activeMeta = snap.activeTrack ? STORY_TRACKS[snap.activeTrack] : STORY_TRACKS.english;

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const handleQuickMute = () => {
    triggerGentleHaptic(8);
    if (!snap.musicEnabled && snap.selectedMusicMode !== "QUIET") {
      void audioEngine.togglePlayPause();
      return;
    }
    const nextMuted = !snap.userMuted;
    audioEngine.setMuted(nextMuted);
    if (nextMuted) {
      onMutedReaction?.();
    }
  };

  return (
    <div ref={containerRef} className="relative flex items-center gap-1.5">
      {/* Unobtrusive "Play Music" pill if browser autoplay blocked a transition */}
      {snap.autoplayBlocked && (
        <button
          type="button"
          onClick={() => {
            triggerGentleHaptic(10);
            void audioEngine.togglePlayPause();
          }}
          className="min-h-[38px] px-3 py-1 rounded-full bg-[#8b1a2b] border border-[#c9a45c] text-[#f3e6e0] font-typewriter text-[11px] flex items-center gap-1.5 shadow-lg cursor-pointer hover:bg-[#a11f34] transition-colors"
        >
          <Play className="w-3 h-3 fill-current" />
          <span>Play Music</span>
        </button>
      )}

      {/* Compact Music Popover Trigger */}
      <button
        type="button"
        onClick={() => {
          triggerGentleHaptic(6);
          setOpen((o) => !o);
        }}
        aria-expanded={open}
        aria-label="Open soundtrack selector and music controls"
        title={isPlaying ? `Now Playing: ${activeMeta.title}` : "Soundtrack Controls"}
        className={`min-h-[44px] px-3 flex items-center gap-1.5 rounded-full bg-[#120508]/80 backdrop-blur-sm border transition-all shadow-md cursor-pointer active:scale-95 ${
          isPlaying
            ? "border-[#c9a45c] text-[#f3e6e0]"
            : "border-[#c9a45c]/40 text-[#e8dcc4] hover:text-[#e8a7b5]"
        }`}
      >
        <Music className={`w-4 h-4 ${isPlaying ? "text-[#e8a7b5]" : ""}`} />
        <span className="hidden sm:inline font-typewriter text-[11px] tracking-wide">
          {isSilent ? "Music Off" : isPlaying ? "Music On" : "Paused"}
        </span>
      </button>

      {/* Quick Mute Toggle */}
      <button
        type="button"
        onClick={handleQuickMute}
        aria-label={snap.userMuted ? "Unmute music" : "Mute music"}
        title={snap.userMuted ? "Unmute music" : "Mute music"}
        className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-[#120508]/80 backdrop-blur-sm border border-[#c9a45c]/40 text-[#e8dcc4] hover:text-[#e8a7b5] hover:border-[#e8a7b5]/60 transition-all shadow-md cursor-pointer active:scale-95"
      >
        {snap.userMuted || snap.selectedMusicMode === "QUIET" ? (
          <VolumeX className="w-4 h-4 sm:w-5 sm:h-5" />
        ) : (
          <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" />
        )}
      </button>

      {/* Expanded Vintage Cream Paper Music Popover */}
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Scrapbook Soundtrack Controls"
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            transition={{ duration: 0.24, ease: MOTION_EASE.silk }}
            className="paper-surface absolute right-0 top-[52px] w-72 sm:w-80 p-4 border-2 border-[#c9a45c] rounded-xs shadow-[0_22px_54px_rgba(18,5,8,0.82)] text-[#3b1219] z-50"
          >
            <div className="border border-[#8b1a2b]/25 p-3 bg-[#f7efe0]/75">
              {/* Now Playing Header */}
              <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-[#8b1a2b]/20">
                <div className="min-w-0">
                  <p className="font-typewriter text-[10px] uppercase tracking-[0.22em] text-[#8b1a2b]">
                    {snap.selectedMusicMode === "QUIET"
                      ? "Quiet Mode"
                      : isPlaying
                      ? "Now Playing"
                      : snap.playbackStatus === "loading"
                      ? "Tuning In..."
                      : "Soundtrack"}
                  </p>
                  <p className="font-serif-editorial text-base font-semibold text-[#5c0f1e] truncate">
                    {activeMeta.title}
                  </p>
                  <p className="font-serif-italic text-xs text-[#6b3f2c]">
                    {activeMeta.artist}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    triggerGentleHaptic(8);
                    void audioEngine.togglePlayPause();
                  }}
                  aria-label={isPlaying ? "Pause soundtrack" : "Play soundtrack"}
                  className="min-w-[38px] min-h-[38px] rounded-full bg-[#5c0f1e] hover:bg-[#8b1a2b] border border-[#c9a45c] text-[#f3e6e0] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                >
                  {isPlaying ? (
                    <Pause className="w-4 h-4" />
                  ) : (
                    <Play className="w-4 h-4 ml-0.5" />
                  )}
                </button>
              </div>

              {snap.errorTrack && (
                <p className="mt-2 font-typewriter text-[10px] text-[#8b1a2b] bg-[#8b1a2b]/10 px-2 py-1 rounded-xs">
                  This audio file could not load right now — try switching tracks.
                </p>
              )}

              {/* Volume Slider */}
              <div className="mt-3 flex items-center gap-2.5">
                <Volume2 className="w-3.5 h-3.5 text-[#5c0f1e] shrink-0" />
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={snap.userMuted ? 0 : snap.musicVolume}
                  aria-label="Soundtrack volume"
                  onChange={(e) => audioEngine.setVolume(Number(e.target.value))}
                  className="w-full accent-[#8b1a2b] cursor-pointer"
                />
                <span className="font-typewriter text-[10px] text-[#5c0f1e] w-8 text-right tabular-nums">
                  {Math.round((snap.userMuted ? 0 : snap.musicVolume) * 100)}%
                </span>
              </div>

              {/* Song Mode Selector */}
              <div className="mt-3 pt-2.5 border-t border-[#8b1a2b]/15">
                <p className="font-typewriter text-[10px] uppercase tracking-wider text-[#5c0f1e] mb-1.5">
                  Soundtrack Mode
                </p>
                <div className="grid grid-cols-1 gap-1.5">
                  {MODE_OPTIONS.map((opt) => {
                    const active = snap.selectedMusicMode === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          triggerGentleHaptic(8);
                          audioEngine.setMusicMode(opt.id);
                          if (opt.id === "QUIET") {
                            onMutedReaction?.();
                          }
                        }}
                        className={`w-full px-2.5 py-1.5 rounded-xs border text-left flex items-center justify-between cursor-pointer transition-colors ${
                          active
                            ? "bg-[#5c0f1e] text-[#f3e6e0] border-[#c9a45c]"
                            : "bg-[#fffaf0] text-[#3b1219] border-[#cbb692] hover:bg-[#efe2c8]"
                        }`}
                      >
                        <span className="font-typewriter text-[11px]">{opt.label}</span>
                        <span
                          className={`font-serif-italic text-[11px] ${
                            active ? "text-[#e8a7b5]" : "text-[#6b3f2c]/80"
                          }`}
                        >
                          {opt.sub}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <p className="mt-2.5 font-handwriting text-base text-[#8b1a2b] text-center">
                our little soundtrack ♥
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
