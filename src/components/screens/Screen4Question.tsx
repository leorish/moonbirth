import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useBirthdayConfig } from "../../context/ConfigContext";
import { useFlowerCompanion } from "../../context/FlowerCompanionProvider";
import { audioEngine, triggerGentleHaptic } from "../../utils/audioEngine";
import { MOTION_EASE, MOTION_SPRING } from "../../utils/motionSystem";
import { BackgroundLayer, PaperButton } from "../ScrapbookPrimitives";
import { PinkPeonySvg } from "../SvgIllustrations";

interface Screen4Props {
  onBack: () => void;
  onYes: (e: React.MouseEvent<HTMLButtonElement>) => void;
}

export const Screen4Question: React.FC<Screen4Props> = ({ onBack, onYes }) => {
  const { config, effectiveMotionEnabled } = useBirthdayConfig();
  const { triggerFlowerReaction } = useFlowerCompanion();
  const [noAttempts, setNoAttempts] = useState(0);
  const [noOffset, setNoOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [celebrating, setCelebrating] = useState(false);
  const yesTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (yesTimerRef.current !== null) {
        window.clearTimeout(yesTimerRef.current);
      }
    };
  }, []);

  const pleadingMessages = [
    "Are you sure? 🥺",
    `Think again, ${config.girlName}…`,
    "Pretty please? 🌹",
    "Okay fine, only YES is left!",
  ];

  // Cap runaway interactions at 4 so it never traps anyone
  const noGone = noAttempts >= 4;
  const noScale = Math.max(0.55, 1 - noAttempts * 0.12);

  const dodgeNo = () => {
    if (noGone) return;
    triggerGentleHaptic(8);
    const next = noAttempts + 1;
    setNoAttempts(next);
    if (next === 1) {
      triggerFlowerReaction("FLOWER_TAPPED", {
        text: "Excuse me? That NO button just ran away for safety! 😂",
        mood: "laughing",
      });
    }

    if (!effectiveMotionEnabled) return;
    const maxX = 88;
    const maxY = 48;
    const randX = (Math.random() > 0.5 ? 1 : -1) * (36 + Math.random() * (maxX - 36));
    const randY = (Math.random() > 0.5 ? 1 : -1) * (18 + Math.random() * (maxY - 18));
    setNoOffset({ x: randX, y: randY });
  };

  const handleSelectYes = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (celebrating) return;
    triggerGentleHaptic(18);
    audioEngine.playSoftChime();
    triggerFlowerReaction("GAME_COMPLETED");
    if (!effectiveMotionEnabled) {
      onYes(e);
      return;
    }
    setCelebrating(true);
    yesTimerRef.current = window.setTimeout(() => {
      yesTimerRef.current = null;
      onYes(e);
    }, 500);
  };

  return (
    <BackgroundLayer theme="velvet">
      <div className="pointer-events-none absolute top-14 left-1 sm:left-6 animate-sway opacity-90">
        <PinkPeonySvg className="w-24 h-24 sm:w-32 sm:h-32" />
      </div>
      <div className="pointer-events-none absolute top-14 right-1 sm:right-6 animate-sway opacity-90 scale-x-[-1]">
        <PinkPeonySvg className="w-24 h-24 sm:w-32 sm:h-32" />
      </div>
      <div className="pointer-events-none absolute bottom-2 left-3 sm:left-10 animate-float opacity-80">
        <PinkPeonySvg className="w-20 h-20 sm:w-28 sm:h-28" />
      </div>
      <div className="pointer-events-none absolute bottom-2 right-3 sm:right-10 animate-float opacity-80 scale-x-[-1]">
        <PinkPeonySvg className="w-20 h-20 sm:w-28 sm:h-28" />
      </div>

      {/* Hanging Cream Paper Tag with Twine Bow */}
      <motion.div
        initial={effectiveMotionEnabled ? { opacity: 0, y: -18, rotate: -2 } : { opacity: 1, rotate: -1 }}
        animate={
          celebrating
            ? { y: -28, scale: 1.03, opacity: 0.35 }
            : { opacity: 1, y: 0, rotate: -1 }
        }
        transition={celebrating ? { duration: 0.45, ease: MOTION_EASE.unfold } : MOTION_SPRING.paper}
        className="relative w-full max-w-md z-10 flex flex-col items-center mt-2"
      >
        <svg viewBox="0 0 180 70" className="w-40 h-16 -mb-3 z-20" fill="none" aria-hidden="true">
          <path d="M90 4 L44 64 M90 4 L136 64" stroke="#c8ad7f" strokeWidth="2.5" />
          <path d="M90 18 C72 6, 58 20, 74 28 C82 32, 88 24, 90 18 Z" fill="#c9a45c" stroke="#7a5b24" strokeWidth="1.5" />
          <path d="M90 18 C108 6, 122 20, 106 28 C98 32, 92 24, 90 18 Z" fill="#c9a45c" stroke="#7a5b24" strokeWidth="1.5" />
          <path d="M90 20 L80 42 M90 20 L100 42" stroke="#c9a45c" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="90" cy="19" r="4" fill="#8b1a2b" />
        </svg>

        <div className="paper-surface relative w-full px-6 py-10 sm:px-10 sm:py-12 rounded-sm shadow-[0_24px_55px_rgba(0,0,0,0.7)] border-2 border-[#b89f76] text-center">
          <div className="mx-auto mb-5 w-5 h-5 rounded-full bg-[#360711] border-2 border-[#c9a45c] shadow-inner" />

          <h2 className="font-typewriter text-2xl sm:text-3xl leading-snug text-[#3b1219] tracking-tight mb-4">
            Would You Like To See It?
          </h2>

          <div className="min-h-[28px] mb-5">
            <AnimatePresence mode="wait">
              {noAttempts > 0 && (
                <motion.p
                  key={noAttempts}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.22, ease: MOTION_EASE.silk }}
                  className="font-handwriting text-xl text-[#8b1a2b]"
                >
                  {pleadingMessages[Math.min(noAttempts - 1, pleadingMessages.length - 1)]}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          <div className="relative flex flex-wrap items-center justify-center gap-5 min-h-[96px]">
            <motion.button
              type="button"
              onClick={handleSelectYes}
              whileHover={effectiveMotionEnabled ? { scale: 1.05 } : undefined}
              whileTap={{ scale: 0.94 }}
              transition={MOTION_SPRING.tactile}
              className="min-h-[48px] min-w-[120px] px-7 py-3 bg-[#8b1a2b] text-[#f3e6e0] font-typewriter text-lg tracking-widest border-t-2 border-l-2 border-[#e8a7b5]/60 border-b-4 border-r-4 border-[#3b0610] shadow-lg cursor-pointer active:border-b-2 active:border-r-2"
            >
              YES ♥
            </motion.button>

            <AnimatePresence>
              {!noGone && (
                <motion.button
                  type="button"
                  onMouseEnter={dodgeNo}
                  onClick={dodgeNo}
                  animate={{
                    x: noOffset.x,
                    y: noOffset.y,
                    scale: noScale,
                  }}
                  exit={{ opacity: 0, scale: 0 }}
                  transition={MOTION_SPRING.tactile}
                  className="min-h-[44px] min-w-[96px] px-5 py-2.5 bg-[#dfd0b2] text-[#3b1219] font-typewriter text-base tracking-widest border-t-2 border-l-2 border-[#ffffff]/70 border-b-4 border-r-4 border-[#8f7954] shadow-md cursor-pointer select-none"
                >
                  NO
                </motion.button>
              )}
            </AnimatePresence>
          </div>

          {/* Celebratory hearts burst on YES */}
          {celebrating && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <motion.span
                  key={i}
                  initial={{ scale: 0.4, opacity: 1, x: 0, y: 0 }}
                  animate={{
                    scale: 1.4,
                    opacity: 0,
                    x: Math.cos((i * 60 * Math.PI) / 180) * 90,
                    y: Math.sin((i * 60 * Math.PI) / 180) * 90 - 20,
                  }}
                  transition={{ duration: 0.48, ease: MOTION_EASE.silk }}
                  className="absolute text-[#8b1a2b] text-2xl"
                >
                  ♥
                </motion.span>
              ))}
            </div>
          )}

          {/* Accessible non-trapping skip/not-now escape route */}
          <div className="mt-4 pt-3 border-t border-[#8b1a2b]/20 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={handleSelectYes}
              className="min-h-[40px] px-3 font-typewriter text-xs text-[#5c0f1e]/80 hover:text-[#8b1a2b] underline cursor-pointer"
            >
              Skip &amp; open surprise ➜
            </button>
          </div>
        </div>
      </motion.div>

      <div className="mt-7 z-10">
        <PaperButton onClick={onBack} variant="cream" className="px-5 text-sm">
          <span aria-hidden="true">←</span>
          <span>Back</span>
        </PaperButton>
      </div>
    </BackgroundLayer>
  );
};
