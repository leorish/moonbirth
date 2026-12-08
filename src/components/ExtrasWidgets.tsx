import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Check, RotateCcw, ArrowRight } from "lucide-react";
import { useBirthdayConfig } from "../context/ConfigContext";
import { useFlowerCompanion } from "../context/FlowerCompanionProvider";
import { audioEngine, triggerGentleHaptic } from "../utils/audioEngine";
import { MOTION_EASE, MOTION_SPRING } from "../utils/motionSystem";
import { AccessibleModal } from "./AccessibleModal";
import { PaperButton } from "./ScrapbookPrimitives";

// ============================================================================
// 1. WELCOME BACK RESUME BANNER ("Welcome back, Prachi 🤍")
// ============================================================================
export const WelcomeBackBanner: React.FC = () => {
  const {
    config,
    progress,
    showResumeBanner,
    dismissResumeBanner,
    resetStory,
  } = useBirthdayConfig();

  if (!showResumeBanner) return null;

  const progressSummary =
    progress.currentScreen > 0
      ? `Page ${progress.currentScreen} of 10`
      : `${progress.openedBudIds.length}/16 blossoms bloomed`;

  return (
    <AnimatePresence>
      <motion.div
        role="region"
        aria-label="Welcome back progress recovery"
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12 }}
        transition={MOTION_SPRING.paper}
        className="fixed top-14 left-1/2 -translate-x-1/2 z-40 w-[min(92vw,440px)] paper-surface border-2 border-[#c9a45c] rounded-sm p-3.5 shadow-[0_18px_40px_rgba(0,0,0,0.75)] text-center"
      >
        <p className="font-script text-3xl text-[#5c0f1e] leading-none">
          Welcome back, {config.girlName} 🤍
        </p>
        <p className="font-typewriter text-[11px] text-[#8b1a2b] mt-1">
          Saved place: {progressSummary} · {progress.openedKeepsakes.length}/4 keepsakes
        </p>
        <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => {
              audioEngine.startBackground(config.bgMusic);
              dismissResumeBanner();
            }}
            className="min-h-[38px] px-3.5 py-1.5 rounded-sm bg-[#8b1a2b] text-[#f3e6e0] font-typewriter text-xs hover:bg-[#a11f34] cursor-pointer flex items-center gap-1"
          >
            <span>Continue My Story</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              audioEngine.startBackground(config.bgMusic);
              resetStory({ resetKeepsakes: true, resetIntro: true });
            }}
            className="min-h-[38px] px-3 py-1.5 rounded-sm bg-[#dfd0b2] text-[#3b1219] border border-[#b89f76] font-typewriter text-xs hover:bg-[#d2be98] cursor-pointer"
          >
            Start From the Beginning
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

// ============================================================================
// 2. INTERACTIVE SPARKLE BUTTERFLY
// ============================================================================
const BUTTERFLY_PERCHES = [
  { x: 16, y: 20 },
  { x: 78, y: 26 },
  { x: 24, y: 66 },
  { x: 74, y: 62 },
];

export const InteractiveButterfly: React.FC<{
  onDiscoverSecret?: () => void;
}> = ({ onDiscoverSecret }) => {
  const { config, progress, markButterflyDiscovered, markSecretUnlocked, effectiveMotionEnabled } =
    useBirthdayConfig();
  const { triggerFlowerReaction } = useFlowerCompanion();

  const [perchIdx, setPerchIdx] = useState(0);
  const [tapCount, setTapCount] = useState(0);
  const [secretModalOpen, setSecretModalOpen] = useState(false);

  const perch = BUTTERFLY_PERCHES[perchIdx % BUTTERFLY_PERCHES.length];

  const handleTapButterfly = () => {
    triggerGentleHaptic(10);
    audioEngine.playSparkleSound();
    const nextTaps = tapCount + 1;
    setTapCount(nextTaps);
    setPerchIdx((p) => (p + 1) % BUTTERFLY_PERCHES.length);

    if (nextTaps >= 3 || progress.butterflyDiscovered) {
      markButterflyDiscovered();
      markSecretUnlocked("butterflySecret");
      setSecretModalOpen(true);
      onDiscoverSecret?.();
      triggerFlowerReaction("SECRET_FOUND", {
        text: config.flowerSecrets.hiddenDiscoveredIntro,
        mood: "excited",
        force: true,
      });
    }
  };

  return (
    <>
      <motion.button
        type="button"
        onClick={handleTapButterfly}
        aria-label={`Interactive pink butterfly (tapped ${tapCount} of 3 times to unlock a secret)`}
        title={config.flowerSecrets.butterflyHint}
        animate={{
          left: `${perch.x}%`,
          top: `${perch.y}%`,
        }}
        transition={{
          left: MOTION_SPRING.botanical,
          top: MOTION_SPRING.botanical,
        }}
        className="absolute z-20 -translate-x-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer group"
      >
        <motion.div
          animate={{
            y: effectiveMotionEnabled ? [0, -5, 0] : 0,
          }}
          transition={{
            y: { duration: 2.5, repeat: Infinity, ease: MOTION_EASE.wave },
          }}
          className="pointer-events-none"
        >
          <svg viewBox="0 0 48 44" className="w-10 h-9 drop-shadow-[0_4px_10px_rgba(232,167,181,0.55)] group-hover:scale-110 transition-transform" aria-hidden="true">
            <path d="M24 22 C14 6, 4 10, 6 22 C8 29, 17 28, 24 23 Z" fill="#f4b6c6" stroke="#c9a45c" strokeWidth="1" />
            <path d="M24 22 C34 6, 44 10, 42 22 C40 29, 31 28, 24 23 Z" fill="#f4b6c6" stroke="#c9a45c" strokeWidth="1" />
            <path d="M24 24 C17 25, 11 35, 17 38 C21 39, 23 31, 24 24 Z" fill="#e8a7b5" stroke="#c9a45c" strokeWidth="0.9" />
            <path d="M24 24 C31 25, 37 35, 31 38 C27 39, 25 31, 24 24 Z" fill="#e8a7b5" stroke="#c9a45c" strokeWidth="0.9" />
            <line x1="24" y1="14" x2="24" y2="33" stroke="#3b1219" strokeWidth="2" strokeLinecap="round" />
            <circle cx="14" cy="17" r="1.4" fill="#fff8fa" />
            <circle cx="34" cy="17" r="1.4" fill="#fff8fa" />
          </svg>
        </motion.div>
        <span className="sr-only">Catch butterfly</span>
      </motion.button>

      <AccessibleModal
        isOpen={secretModalOpen}
        onClose={() => setSecretModalOpen(false)}
        ariaLabel="Pink Butterfly Secret"
        maxWidthClass="max-w-sm"
      >
        <div className="text-center py-2">
          <Sparkles className="w-8 h-8 text-[#c9a45c] mx-auto mb-2" />
          <h3 className="font-script text-3xl text-[#5c0f1e] mb-2">
            Butterfly Sparkle Note
          </h3>
          <p className="font-handwriting text-2xl text-[#3b1219]">
            {config.hiddenMessages.butterflySecret}
          </p>
        </div>
      </AccessibleModal>
    </>
  );
};

// ============================================================================
// 3. TWO TRUTHS AND A SILLY LIE MINI-GAME MODAL (Screen 7)
// ============================================================================
export const TwoTruthsGameModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
}> = ({ isOpen, onClose }) => {
  const { config, progress, markTwoTruthsCompleted } = useBirthdayConfig();
  const { triggerFlowerReaction } = useFlowerCompanion();

  const [roundIdx, setRoundIdx] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  const rounds = config.twoTruthsRounds;
  const round = rounds[roundIdx] || rounds[0];

  if (!round) return null;

  const isCorrect = selectedIdx === round.lieIndex;

  const handlePick = (idx: number) => {
    triggerGentleHaptic(10);
    audioEngine.playBloomSound();
    setSelectedIdx(idx);
    markTwoTruthsCompleted(roundIdx);
    if (idx === round.lieIndex) {
      triggerFlowerReaction("GAME_COMPLETED");
    }
  };

  const goNextRound = () => {
    setSelectedIdx(null);
    setRoundIdx((r) => (r + 1) % rounds.length);
  };

  return (
    <AccessibleModal
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel="Two Truths and a Silly Lie Game"
      maxWidthClass="max-w-lg"
    >
      <div>
        <div className="text-center mb-4">
          <h3 className="font-script text-4xl text-[#5c0f1e] leading-none">
            Two Truths &amp; a Silly Lie
          </h3>
          <p className="font-typewriter text-xs text-[#8b1a2b] mt-1">
            {round.prompt} · Round {roundIdx + 1} of {rounds.length} (
            {progress.twoTruthsCompleted.length}/{rounds.length} played)
          </p>
        </div>

        <div className="space-y-2.5">
          {round.statements.map((stmt, idx) => {
            const chosen = selectedIdx === idx;
            const isTheLie = idx === round.lieIndex;
            const showResult = selectedIdx !== null;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handlePick(idx)}
                className={`w-full min-h-[48px] text-left p-3.5 rounded-sm border transition-all cursor-pointer font-typewriter text-xs sm:text-sm flex items-start gap-2.5 ${
                  showResult && isTheLie
                    ? "bg-[#e8a7b5]/35 border-[#8b1a2b] text-[#3b1219]"
                    : chosen
                    ? "bg-[#dfd0b2] border-[#8b1a2b]/60 text-[#3b1219]"
                    : "bg-[#fffaf0] hover:bg-[#f4ead7] border-[#cbb692] text-[#3b1219]"
                }`}
              >
                <span className="font-bold text-[#8b1a2b] shrink-0">0{idx + 1}.</span>
                <span className="flex-1">{stmt}</span>
                {showResult && isTheLie && (
                  <Check className="w-4 h-4 text-[#8b1a2b] shrink-0 mt-0.5" />
                )}
              </button>
            );
          })}
        </div>

        {selectedIdx !== null && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 p-3.5 bg-[#f4ead7] border border-dashed border-[#c9a45c] rounded-sm text-center"
          >
            <p className="font-handwriting text-xl text-[#5c0f1e]">
              {isCorrect ? round.reactionCorrect : round.reactionWrong}
            </p>
            <div className="mt-3 flex justify-center gap-2">
              <PaperButton onClick={goNextRound} variant="crimson" className="text-xs px-4">
                <span>Next Round ➜</span>
              </PaperButton>
              <button
                type="button"
                onClick={() => setSelectedIdx(null)}
                className="min-h-[40px] px-3 font-typewriter text-xs text-[#5c0f1e] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Try Again</span>
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </AccessibleModal>
  );
};

// ============================================================================
// 4. FUNNY REACTIVE SCRAPBOOK STICKERS (Screen 7)
// ============================================================================
const FUNNY_STICKERS = [
  { id: "dramatic-flower", icon: "🌸", label: "Dramatic Flower", line: "These Polaroids deserve an Oscar." },
  { id: "blushing-heart", icon: "💗", label: "Blushing Heart", line: "Stop, my paper edges are blushing!" },
  { id: "sleepy-moon", icon: "🌙", label: "Sleepy Moon", line: "Up past midnight smiling at photos again?" },
  { id: "excited-star", icon: "⭐", label: "Excited Star", line: "Best scrapbook collection of 2026!" },
  { id: "smiling-envelope", icon: "💌", label: "Smiling Envelope", line: "Signed sealed & delivered with love!" },
];

export const FunnyStickerStrip: React.FC = () => {
  const [activeNote, setActiveNote] = useState<string | null>(null);

  return (
    <div className="w-full max-w-[235px] paper-surface p-2.5 rounded-sm border border-[#cbb692] shadow-md text-center">
      <p className="font-typewriter text-[10px] uppercase tracking-wider text-[#8b1a2b] mb-1.5">
        Tap a Sticker
      </p>
      <div className="flex items-center justify-center gap-1">
        {FUNNY_STICKERS.map((st) => (
          <motion.button
            key={st.id}
            type="button"
            onClick={() => {
              triggerGentleHaptic(8);
              audioEngine.playSparkleSound();
              setActiveNote(st.line);
            }}
            whileHover={{ scale: 1.18, rotate: -6 }}
            whileTap={{ scale: 0.9 }}
            aria-label={st.label}
            title={st.label}
            className="min-w-[36px] min-h-[36px] rounded-full hover:bg-[#e8a7b5]/30 flex items-center justify-center text-lg cursor-pointer"
          >
            {st.icon}
          </motion.button>
        ))}
      </div>
      {activeNote && (
        <p className="mt-1.5 font-handwriting text-base text-[#5c0f1e] leading-tight">
          {activeNote}
        </p>
      )}
    </div>
  );
};
