import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowLeftRight,
  Heart,
  Pause,
  Play,
  RotateCcw,
  Volume2,
} from "lucide-react";
import { useBirthdayConfig } from "../context/ConfigContext";
import { useFlowerCompanion } from "../context/FlowerCompanionProvider";
import {
  audioEngine,
  STORY_TRACKS,
  triggerGentleHaptic,
} from "../utils/audioEngine";
import { MOTION_EASE, MOTION_SPRING } from "../utils/motionSystem";
import { AccessibleModal } from "./AccessibleModal";
import { useAudioSnapshot } from "./MusicControlPopover";

interface VintageGramophoneModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenMusicBox?: () => void;
}

const RAABTA_NOTE =
  "Some connections are difficult to explain. You just feel them. And somehow, you became one of my favourite feelings. 🤍";

/**
 * Detailed vintage illustrated gramophone with walnut wooden base, sculpted
 * antique-gold horn, precision-centered spinning vinyl with grooves & burgundy
 * RAABTA label, articulated tonearm, and subtle warm horn glow when playing.
 */
const LuxuryGramophoneVisual: React.FC<{
  isPlaying: boolean;
  isEnded: boolean;
  motionEnabled: boolean;
}> = ({ isPlaying, isEnded, motionEnabled }) => {
  const spinRunning = isPlaying && motionEnabled;

  return (
    <div className="relative mx-auto w-56 h-56 sm:w-64 sm:h-64 flex items-center justify-center select-none">
      {/* Subtle warm golden illumination behind the horn when playing */}
      <motion.div
        aria-hidden="true"
        animate={{
          opacity: isPlaying ? 0.85 : isEnded ? 0.52 : 0.16,
          scale: isPlaying ? 1.05 : 0.96,
        }}
        transition={{ duration: 0.7, ease: MOTION_EASE.silk }}
        className="pointer-events-none absolute inset-4 rounded-full"
        style={{
          background:
            "radial-gradient(circle at 54% 34%, rgba(201, 164, 92, 0.38) 0%, rgba(232, 167, 181, 0.14) 46%, transparent 74%)",
        }}
      />

      {/* Minimal luxury floating musical accents while Raabta is playing */}
      <AnimatePresence>
        {isPlaying && motionEnabled && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-visible">
            {[
              { char: "♪", left: "66%", top: "18%", delay: 0, color: "#c9a45c" },
              { char: "♡", left: "78%", top: "28%", delay: 1.1, color: "#e8a7b5" },
              { char: "♫", left: "72%", top: "12%", delay: 2.2, color: "#8b1a2b" },
              { char: "✦", left: "60%", top: "10%", delay: 1.6, color: "#c9a45c" },
            ].map((p, idx) => (
              <motion.span
                key={idx}
                initial={{ opacity: 0, y: 12, scale: 0.75 }}
                animate={{
                  opacity: [0, 0.85, 0],
                  y: [12, -22, -34],
                  x: [0, idx % 2 === 0 ? 7 : -6, idx % 2 === 0 ? 11 : -9],
                  scale: [0.8, 1.05, 0.85],
                }}
                exit={{ opacity: 0, transition: { duration: 0.25 } }}
                transition={{
                  duration: 3.4,
                  repeat: Infinity,
                  delay: p.delay,
                  ease: "easeOut",
                }}
                style={{ left: p.left, top: p.top, color: p.color }}
                className="absolute text-sm sm:text-base drop-shadow-xs"
              >
                {p.char}
              </motion.span>
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* Tiny golden sparkle when song finishes */}
      <AnimatePresence>
        {isEnded && motionEnabled && (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: [0, 1, 0.75], scale: [0.7, 1.15, 1] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: MOTION_EASE.silk }}
            className="pointer-events-none absolute top-7 right-7 text-[#c9a45c] text-xl"
          >
            ✦
          </motion.div>
        )}
      </AnimatePresence>

      <svg
        viewBox="0 0 260 250"
        className="w-full h-full drop-shadow-[0_14px_24px_rgba(18,5,8,0.28)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="walnutTopG" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#85513a" />
            <stop offset="55%" stopColor="#6b3f2c" />
            <stop offset="100%" stopColor="#472619" />
          </linearGradient>
          <linearGradient id="walnutFrontG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6b3f2c" />
            <stop offset="50%" stopColor="#563020" />
            <stop offset="100%" stopColor="#3a1e13" />
          </linearGradient>
          <linearGradient id="goldHornG" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#efd8a0" />
            <stop offset="42%" stopColor="#c9a45c" />
            <stop offset="78%" stopColor="#9d7430" />
            <stop offset="100%" stopColor="#6e4d18" />
          </linearGradient>
          <radialGradient id="hornBellInnerG" cx="45%" cy="45%" r="58%">
            <stop offset="0%" stopColor={isPlaying ? "#f6e3b3" : "#b8904a"} />
            <stop offset="45%" stopColor={isPlaying ? "#a8772e" : "#78531f"} />
            <stop offset="100%" stopColor="#3b220c" />
          </radialGradient>
          <radialGradient id="vinylSheenG" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#352d30" />
            <stop offset="35%" stopColor="#171214" />
            <stop offset="70%" stopColor="#261f22" />
            <stop offset="100%" stopColor="#0d090b" />
          </radialGradient>
        </defs>

        <ellipse cx="130" cy="233" rx="88" ry="10" fill="rgba(18, 5, 8, 0.24)" />

        <path
          d="M 168 158 C 194 148, 206 118, 190 92"
          fill="none"
          stroke="url(#goldHornG)"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <circle cx="192" cy="116" r="5" fill="#e8cf94" stroke="#6e4d18" strokeWidth="1.2" />

        <g>
          <path
            d="M 188 94 C 174 88, 152 80, 134 62 L 116 86 C 142 96, 166 102, 184 104 Z"
            fill="url(#goldHornG)"
            stroke="#6e4d18"
            strokeWidth="1.2"
          />
          <path
            d="M 134 62 C 120 34, 152 14, 182 28 C 208 40, 212 76, 186 96 C 166 112, 136 104, 116 86 Z"
            fill="url(#goldHornG)"
            stroke="#73511a"
            strokeWidth="1.4"
          />
          <ellipse
            cx="154"
            cy="60"
            rx="27"
            ry="38"
            transform="rotate(-24 154 60)"
            fill="url(#hornBellInnerG)"
            stroke="#efd8a0"
            strokeWidth="1.6"
          />
          <path
            d="M 140 34 Q 154 58 171 84 M 129 52 Q 154 60 179 68 M 136 74 Q 154 62 172 44"
            stroke="rgba(255, 240, 200, 0.28)"
            strokeWidth="1.1"
            fill="none"
          />
          {isPlaying && (
            <ellipse
              cx="154"
              cy="60"
              rx="18"
              ry="26"
              transform="rotate(-24 154 60)"
              fill="rgba(255, 232, 178, 0.22)"
            />
          )}
        </g>

        <g>
          <rect
            x="44"
            y="168"
            width="172"
            height="14"
            rx="3"
            fill="url(#walnutTopG)"
            stroke="#3a1e13"
            strokeWidth="1.2"
          />
          <rect
            x="52"
            y="182"
            width="156"
            height="42"
            rx="2"
            fill="url(#walnutFrontG)"
            stroke="#3a1e13"
            strokeWidth="1.3"
          />
          <rect
            x="64"
            y="190"
            width="132"
            height="25"
            rx="1.5"
            fill="none"
            stroke="#c9a45c"
            strokeOpacity="0.6"
            strokeWidth="1.1"
          />
          <circle cx="130" cy="202.5" r="5" fill="#5c0f1e" stroke="#c9a45c" strokeWidth="1.2" />
          <circle cx="130" cy="202.5" r="1.6" fill="#efd8a0" />
          <rect
            x="44"
            y="223"
            width="172"
            height="8"
            rx="2"
            fill="#472619"
            stroke="#2a140c"
            strokeWidth="1"
          />
          <path
            d="M 208 202 L 222 202 L 222 191 L 230 191"
            fill="none"
            stroke="url(#goldHornG)"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="231" cy="191" r="3" fill="#5c0f1e" stroke="#c9a45c" strokeWidth="1" />
        </g>

        <g transform="translate(106, 128)">
          <circle cx="0" cy="3" r="53" fill="#8d6725" opacity="0.55" />
          <g
            className="animate-vinyl-spin"
            style={{
              transformOrigin: "0px 0px",
              animationPlayState: spinRunning ? "running" : "paused",
            }}
          >
            <circle cx="0" cy="0" r="52" fill="url(#vinylSheenG)" stroke="#0c080a" strokeWidth="1.5" />
            {[46, 42, 38, 34, 30, 26].map((r) => (
              <circle
                key={r}
                cx="0"
                cy="0"
                r={r}
                fill="none"
                stroke="rgba(243, 230, 224, 0.085)"
                strokeWidth="0.75"
              />
            ))}
            <path
              d="M 0 0 L -24 -44 A 50 50 0 0 1 12 -49 Z"
              fill="rgba(255, 245, 232, 0.09)"
            />
            <path
              d="M 0 0 L 24 44 A 50 50 0 0 1 -12 49 Z"
              fill="rgba(255, 245, 232, 0.07)"
            />
            <circle cx="0" cy="0" r="19" fill="#5c0f1e" stroke="#c9a45c" strokeWidth="1.4" />
            <circle cx="0" cy="0" r="15.5" fill="none" stroke="#c9a45c" strokeOpacity="0.55" strokeWidth="0.7" />
            <text
              x="0"
              y="-5.5"
              textAnchor="middle"
              fill="#e8dcc4"
              fontSize="4.8"
              fontFamily="Georgia, serif"
              letterSpacing="0.9"
            >
              RAABTA
            </text>
            <text
              x="0"
              y="10"
              textAnchor="middle"
              fill="#e8a7b5"
              fontSize="4"
              fontFamily="Georgia, serif"
            >
              ♥ 33 RPM
            </text>
            <circle cx="0" cy="0" r="3.2" fill="#e8cf94" stroke="#5c0f1e" strokeWidth="0.8" />
            <circle cx="0" cy="0" r="1" fill="#3a1e13" />
          </g>
        </g>

        <g
          style={{
            transformOrigin: "178px 146px",
            transform: isPlaying ? "rotate(12deg)" : "rotate(-8deg)",
            transition: "transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          <circle cx="178" cy="146" r="6.5" fill="url(#goldHornG)" stroke="#593b12" strokeWidth="1.2" />
          <path
            d="M 178 146 Q 160 154 142 146"
            fill="none"
            stroke="url(#goldHornG)"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="141" cy="145" r="5" fill="#c9a45c" stroke="#5c0f1e" strokeWidth="1.1" />
          <circle cx="141" cy="145" r="1.8" fill="#5c0f1e" />
        </g>
      </svg>

      <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#24080e]/90 border border-[#c9a45c]/60 shadow-sm">
        <span
          className={`w-2 h-2 rounded-full transition-colors duration-300 ${
            isPlaying
              ? "bg-[#e8c674] shadow-[0_0_8px_#e8c674]"
              : isEnded
              ? "bg-[#e8a7b5]"
              : "bg-[#c9a45c]/40"
          }`}
        />
        <span className="font-typewriter text-[10px] tracking-wider uppercase text-[#e8dcc4]">
          {isPlaying ? "Spinning" : isEnded ? "Finished" : "33 RPM · Vintage"}
        </span>
      </div>
    </div>
  );
};

export const VintageGramophoneModal: React.FC<VintageGramophoneModalProps> = ({
  isOpen,
  onClose,
  onOpenMusicBox,
}) => {
  const { config, effectiveMotionEnabled } = useBirthdayConfig();
  const { triggerFlowerReaction, setPausedForMedia } = useFlowerCompanion();
  const audioSnap = useAudioSnapshot();

  const hasVoiceUrl = audioEngine.isConfiguredUrl(config.voiceMessageUrl);
  const [buttonHeartPop, setButtonHeartPop] = useState(false);

  // Optional Secondary Personal Voice Message State
  const voiceAudioRef = useRef<HTMLAudioElement | null>(null);
  const [voicePlaying, setVoicePlaying] = useState(false);
  const [voiceProgress, setVoiceProgress] = useState(0);
  const [voiceDuration, setVoiceDuration] = useState(0);
  const [voiceVolume, setVoiceVolume] = useState(0.85);
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const reactedRaabtaRef = useRef(false);

  const isRaabtaActive = audioSnap.activeTrack === "hindi";
  const isRaabtaPlaying = isRaabtaActive && audioSnap.playbackStatus === "playing";
  const isRaabtaEnded = isRaabtaActive && audioSnap.playbackStatus === "ended";
  const isRaabtaError = audioSnap.errorTrack === "hindi";
  const currentPos = isRaabtaActive
    ? audioSnap.activeTrackCurrentTime
    : audioSnap.hindiPlaybackPosition;
  const duration = isRaabtaActive ? audioSnap.activeTrackDuration : 0;

  // Trigger smooth crossfade to Raabta when Gramophone opens (only if music is already enabled!)
  useEffect(() => {
    if (isOpen) {
      reactedRaabtaRef.current = false;
      audioEngine.openGramophoneRaabta(true);
    } else {
      if (voiceAudioRef.current) {
        voiceAudioRef.current.pause();
      }
      setVoicePlaying(false);
      audioEngine.setPausedForVoice(false);
      setPausedForMedia(false);
      audioEngine.closeGramophoneModal();
    }
  }, [isOpen, setPausedForMedia]);

  // Subtle Flower Companion reaction once when Raabta starts playing
  useEffect(() => {
    if (isOpen && isRaabtaPlaying && !reactedRaabtaRef.current) {
      reactedRaabtaRef.current = true;
      triggerFlowerReaction("MEMORY_DISCOVERED", {
        text: "Wait, this song feels special.",
        mood: "emotional",
        force: true,
      });
    }
  }, [isOpen, isRaabtaPlaying, triggerFlowerReaction]);

  const handlePlayPauseRaabta = async () => {
    triggerGentleHaptic(12);
    setButtonHeartPop(true);
    window.setTimeout(() => setButtonHeartPop(false), 500);

    if (voiceAudioRef.current && !voiceAudioRef.current.paused) {
      voiceAudioRef.current.pause();
      setVoicePlaying(false);
      audioEngine.setPausedForVoice(false);
      setPausedForMedia(false);
    }

    if (isRaabtaPlaying) {
      await audioEngine.togglePlayPause();
    } else if (isRaabtaEnded) {
      await audioEngine.playGramophoneRaabta(true);
    } else {
      await audioEngine.playGramophoneRaabta(!isRaabtaActive);
    }
  };

  const handleReplayRaabta = async () => {
    triggerGentleHaptic(10);
    await audioEngine.playGramophoneRaabta(true);
  };

  const handleBackToEnglish = async () => {
    triggerGentleHaptic(10);
    await audioEngine.returnToBackgroundMusic();
  };

  const toggleVoiceNote = () => {
    const el = voiceAudioRef.current;
    if (!el || !hasVoiceUrl) return;
    triggerGentleHaptic(10);

    if (voicePlaying) {
      el.pause();
      setVoicePlaying(false);
      audioEngine.setPausedForVoice(false);
      setPausedForMedia(false);
    } else {
      setVoiceError(null);
      audioEngine.setPausedForVoice(true);
      setPausedForMedia(true);
      el.volume = voiceVolume;
      el.play()
        .then(() => setVoicePlaying(true))
        .catch(() => {
          setVoiceError("Could not play this recording in your browser.");
          audioEngine.setPausedForVoice(false);
          setPausedForMedia(false);
        });
    }
  };

  const formatTime = (sec: number) => {
    if (!Number.isFinite(sec) || sec <= 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, "0")}`;
  };

  return (
    <AccessibleModal
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel="Our Little Gramophone — Raabta"
      maxWidthClass="max-w-3xl"
      panelClassName="bg-[#e8dcc4] border-2 border-[#c9a45c] p-5 sm:p-8 shadow-[0_28px_72px_rgba(18,5,8,0.88)]"
    >
      <div className="relative text-[#3b1219]">
        <div className="border border-[#5c0f1e]/25 p-4 sm:p-6 bg-[#efe4ce]/65 rounded-xs">
          {/* Header */}
          <div className="text-center mb-5 pr-6 sm:pr-0">
            <p className="font-typewriter text-[11px] uppercase tracking-[0.28em] text-[#6b3f2c]">
              OUR LITTLE GRAMOPHONE
            </p>
            <div className="mt-1 flex items-center justify-center gap-2 text-[#c9a45c]">
              <span className="h-px w-10 bg-[#c9a45c]/60" />
              <span className="text-xs">✦</span>
              <span className="h-px w-10 bg-[#c9a45c]/60" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            {/* Left: Detailed Vintage Gramophone */}
            <div className="md:col-span-5 flex flex-col items-center">
              <LuxuryGramophoneVisual
                isPlaying={isRaabtaPlaying}
                isEnded={isRaabtaEnded}
                motionEnabled={effectiveMotionEnabled}
              />
            </div>

            {/* Right: Raabta Details, Handwritten Note & Vintage Controls */}
            <div className="md:col-span-7 flex flex-col items-center md:items-start text-center md:text-left">
              <h3 className="font-script text-4xl sm:text-5xl text-[#5c0f1e] leading-none">
                {STORY_TRACKS.hindi.title}
              </h3>
              <p className="font-serif-italic text-base sm:text-lg text-[#6b3f2c] mt-1">
                {STORY_TRACKS.hindi.artist}
              </p>

              {/* Handwritten Paper Note */}
              <div className="relative w-full mt-4 p-4 sm:p-5 bg-[#f7efe0] border border-[#c9a45c]/70 shadow-sm -rotate-[0.5deg]">
                <div
                  aria-hidden="true"
                  className="absolute -top-2.5 left-6 w-14 h-4 bg-[#d6c297]/80 rotate-2 shadow-xs"
                />
                <p className="font-handwriting text-xl sm:text-2xl leading-snug text-[#3b1219]">
                  “{RAABTA_NOTE}”
                </p>
              </div>

              {/* Progress Indicator + Volume Control */}
              <div className="w-full mt-4 p-3.5 bg-[#f4ead7] border border-[#cbb692] rounded-xs space-y-2.5">
                {isRaabtaError ? (
                  <p className="font-typewriter text-xs text-[#8b1a2b]">
                    Could not load Raabta right now. Check that{" "}
                    <code>/audio/raabta.mp3</code> is available.
                  </p>
                ) : (
                  <>
                    <div>
                      <input
                        type="range"
                        min={0}
                        max={duration > 0 ? duration : 244}
                        step={0.5}
                        value={Math.min(currentPos, duration > 0 ? duration : 244)}
                        disabled={!isRaabtaActive}
                        aria-label="Raabta song progress"
                        onChange={(e) => audioEngine.seekActiveTrack(Number(e.target.value))}
                        className="w-full accent-[#8b1a2b] cursor-pointer disabled:opacity-50"
                      />
                      <div className="flex justify-between font-typewriter text-[11px] text-[#5c0f1e] tabular-nums">
                        <span>{formatTime(currentPos)}</span>
                        <span>
                          {audioSnap.crossfadeInProgress
                            ? "Crossfading..."
                            : formatTime(duration > 0 ? duration : 244)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <Volume2 className="w-4 h-4 text-[#5c0f1e] shrink-0" />
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={audioSnap.userMuted ? 0 : audioSnap.musicVolume}
                        aria-label="Gramophone volume"
                        onChange={(e) => audioEngine.setVolume(Number(e.target.value))}
                        className="w-32 accent-[#8b1a2b] cursor-pointer"
                      />
                      <span className="font-typewriter text-[10px] text-[#5c0f1e] tabular-nums">
                        {Math.round(
                          (audioSnap.userMuted ? 0 : audioSnap.musicVolume) * 100
                        )}
                        %
                      </span>
                    </div>
                  </>
                )}
              </div>

              {/* Vintage Gramophone Action Controls */}
              <div className="mt-4 w-full flex flex-wrap items-center justify-center md:justify-start gap-2.5">
                <motion.button
                  type="button"
                  onClick={handlePlayPauseRaabta}
                  whileHover={effectiveMotionEnabled ? { scale: 1.03, y: -1 } : undefined}
                  whileTap={{ scale: 0.97 }}
                  transition={MOTION_SPRING.tactile}
                  className="relative min-h-[44px] px-5 py-2 rounded-xs bg-[#5c0f1e] hover:bg-[#701325] border border-[#c9a45c] text-[#f3e6e0] font-typewriter text-xs tracking-wider shadow-md flex items-center gap-2 cursor-pointer transition-colors"
                >
                  {isRaabtaPlaying ? (
                    <>
                      <Pause className="w-4 h-4 text-[#e8a7b5]" />
                      <span>Pause Raabta</span>
                    </>
                  ) : isRaabtaEnded ? (
                    <>
                      <RotateCcw className="w-4 h-4 text-[#e8a7b5]" />
                      <span>Replay Raabta ♡</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 text-[#e8a7b5] fill-[#e8a7b5]/30" />
                      <span>Play Raabta ♡</span>
                    </>
                  )}

                  <AnimatePresence>
                    {buttonHeartPop && effectiveMotionEnabled && (
                      <motion.span
                        aria-hidden="true"
                        initial={{ opacity: 1, y: 0, scale: 0.7 }}
                        animate={{ opacity: 0, y: -24, scale: 1.45 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.45 }}
                        className="pointer-events-none absolute -top-2 right-3 text-[#e8a7b5]"
                      >
                        <Heart className="w-4 h-4 fill-[#e8a7b5]" />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>

                <button
                  type="button"
                  onClick={handleReplayRaabta}
                  aria-label="Replay Raabta from beginning"
                  className="min-h-[44px] px-3.5 py-2 rounded-xs bg-[#f6eee0] hover:bg-[#fffaf0] border border-[#b89f76] text-[#5c0f1e] font-typewriter text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Replay</span>
                </button>

                <button
                  type="button"
                  onClick={handleBackToEnglish}
                  className="min-h-[44px] px-3.5 py-2 rounded-xs bg-[#efe2c8] hover:bg-[#e5d2b0] border border-[#b89f76] text-[#5c0f1e] font-typewriter text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5 text-[#8b1a2b]" />
                  <span>Back to Background Music</span>
                </button>
              </div>
            </div>
          </div>

          {/* Optional Secondary Personal Voice Message (Hidden when unconfigured) */}
          {hasVoiceUrl && (
            <div className="mt-6 pt-5 border-t border-[#8b1a2b]/20">
              <p className="font-typewriter text-xs uppercase tracking-[0.2em] text-[#5c0f1e] mb-2.5">
                A Little Message From Me
              </p>
              <div className="space-y-2.5 bg-[#f4ead7] p-3.5 border border-[#cbb692] rounded-xs">
                <audio
                  ref={voiceAudioRef}
                  src={config.voiceMessageUrl}
                  onLoadedMetadata={(e) => setVoiceDuration(e.currentTarget.duration || 0)}
                  onTimeUpdate={(e) => setVoiceProgress(e.currentTarget.currentTime || 0)}
                  onEnded={() => {
                    setVoicePlaying(false);
                    audioEngine.setPausedForVoice(false);
                    setPausedForMedia(false);
                  }}
                  onError={() => {
                    setVoicePlaying(false);
                    setVoiceError("Could not load voice message audio.");
                    audioEngine.setPausedForVoice(false);
                    setPausedForMedia(false);
                  }}
                />
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={toggleVoiceNote}
                    aria-label={voicePlaying ? "Pause personal voice message" : "Play personal voice message"}
                    className="min-w-[42px] min-h-[42px] rounded-full bg-[#8b1a2b] text-[#f3e6e0] flex items-center justify-center cursor-pointer shrink-0"
                  >
                    {voicePlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </button>
                  <div className="flex-1">
                    <input
                      type="range"
                      min={0}
                      max={voiceDuration || 100}
                      value={voiceProgress}
                      aria-label="Voice message timeline"
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setVoiceProgress(val);
                        if (voiceAudioRef.current) voiceAudioRef.current.currentTime = val;
                      }}
                      className="w-full accent-[#8b1a2b] cursor-pointer"
                    />
                    <div className="flex justify-between font-typewriter text-[11px] text-[#5c0f1e] tabular-nums">
                      <span>{formatTime(voiceProgress)}</span>
                      <span>{formatTime(voiceDuration)}</span>
                    </div>
                  </div>
                </div>
                {voiceError && (
                  <p className="font-typewriter text-xs text-[#8b1a2b]">{voiceError}</p>
                )}
              </div>
            </div>
          )}

          {/* Preserved quiet Antique Music Box link */}
          {onOpenMusicBox && (
            <div className="mt-5 pt-3 border-t border-[#5c0f1e]/15 text-center">
              <button
                type="button"
                onClick={onOpenMusicBox}
                className="font-typewriter text-[11px] text-[#6b3f2c]/80 hover:text-[#5c0f1e] underline underline-offset-4 cursor-pointer"
              >
                Or wind up the Antique Music Box
              </button>
            </div>
          )}
        </div>
      </div>
    </AccessibleModal>
  );
};
