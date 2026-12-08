import React, { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { HeartHandshake } from "lucide-react";
import { useBirthdayConfig } from "../../context/ConfigContext";
import { useFlowerCompanion } from "../../context/FlowerCompanionProvider";
import { audioEngine, triggerGentleHaptic } from "../../utils/audioEngine";
import { MOTION_EASE, MOTION_SPRING } from "../../utils/motionSystem";
import { BackgroundLayer, PaperButton } from "../ScrapbookPrimitives";
import { ChibiCoupleSvg, PinkPeonySvg, RedLilySvg } from "../SvgIllustrations";

interface Screen5Props {
  onBack: () => void;
  onNext: () => void;
}

export const Screen5Chibi: React.FC<Screen5Props> = ({ onBack, onNext }) => {
  const { effectiveMotionEnabled, animationIntensity } = useBirthdayConfig();
  const { triggerFlowerReaction } = useFlowerCompanion();
  const [hugCount, setHugCount] = useState(0);
  const [isHugging, setIsHugging] = useState(false);
  const hugTimerRef = useRef<number | null>(null);
  const isGentle = animationIntensity === "gentle";

  useEffect(() => {
    return () => {
      if (hugTimerRef.current !== null) {
        window.clearTimeout(hugTimerRef.current);
      }
    };
  }, []);

  const handleOneMoreHug = () => {
    triggerGentleHaptic(15);
    audioEngine.playSoftChime();
    setHugCount((c) => c + 1);
    setIsHugging(true);
    triggerFlowerReaction("MEMORY_DISCOVERED", {
      text: "Okay stop, that hug is officially too adorable! 🤍",
      mood: "happy",
    });
    if (hugTimerRef.current !== null) {
      window.clearTimeout(hugTimerRef.current);
    }
    hugTimerRef.current = window.setTimeout(() => {
      hugTimerRef.current = null;
      setIsHugging(false);
    }, 1250);
  };

  // Vary heart offsets slightly on each hug without ever overwhelming the screen
  const heartPattern = [
    { x: -75 - (hugCount % 2) * 14, delay: 0 },
    { x: 0, delay: 0.25 },
    { x: 75 + (hugCount % 3) * 10, delay: 0.5 },
  ];

  return (
    <BackgroundLayer theme="gingham">
      <div className="pointer-events-none absolute top-14 left-2 sm:left-6 animate-sway opacity-85">
        <PinkPeonySvg className="w-20 h-20 sm:w-28 sm:h-28" />
      </div>
      <div className="pointer-events-none absolute bottom-4 right-2 sm:right-6 animate-sway opacity-85">
        <RedLilySvg className="w-20 h-20 sm:w-28 sm:h-28" />
      </div>

      {/* Lace-bordered Cream Frame */}
      <motion.div
        initial={effectiveMotionEnabled ? { opacity: 0, scale: 0.94, rotate: 1.5 } : { opacity: 1, rotate: 0.8 }}
        animate={{ opacity: 1, scale: 1, rotate: 0.8 }}
        transition={MOTION_SPRING.paper}
        className="scalloped-card relative w-full max-w-lg px-6 py-8 sm:px-10 sm:py-10 text-center z-10"
      >
        {/* Warm soft radial aura behind chibi couple (blur-free for crisp 60fps mobile) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-4 rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(232, 167, 181, 0.28) 0%, rgba(232, 167, 181, 0.08) 45%, transparent 72%)",
          }}
        />

        <div className="relative border-2 border-dashed border-[#c9a45c]/80 p-4 sm:p-6 bg-[#f2e8d4]/65">
          <h2 className="font-script text-4xl sm:text-5xl text-[#5c0f1e] mb-1">
            Yay, Finally You Are Here!
          </h2>
          <p className="font-handwriting text-lg text-[#8b1a2b] mb-3">
            The warmest birthday hug just for you
          </p>

          <div className="relative mx-auto w-fit flex items-center justify-center my-2">
            {/* Soft floating hearts (varied arrangement per hug tap) */}
            {effectiveMotionEnabled &&
              heartPattern.map((hp, idx) => (
                <motion.span
                  key={`${hugCount}-${idx}`}
                  aria-hidden="true"
                  initial={{ y: 8, x: hp.x, opacity: 0, scale: 0.7 }}
                  animate={{
                    y: isGentle ? [-4, -16, -24] : [-4, -24, -36],
                    opacity: [0, 0.95, 0],
                    scale: [0.75, isHugging ? 1.3 : 1.12, 0.85],
                  }}
                  transition={{
                    duration: isHugging ? 1.2 : 2.8,
                    repeat: isHugging ? 0 : Infinity,
                    delay: hp.delay,
                    ease: MOTION_EASE.silk,
                  }}
                  className={`pointer-events-none absolute -top-2 select-none ${
                    idx === 1 ? "text-[#8b1a2b] text-xl" : "text-[#e8a7b5] text-base"
                  }`}
                >
                  ♥
                </motion.span>
              ))}

            <motion.div
              animate={
                !effectiveMotionEnabled
                  ? undefined
                  : isHugging
                  ? { scale: [1, 1.055, 1], y: [0, -7, 0] }
                  : { y: isGentle ? [0, -3, 0] : [0, -5, 0], rotate: isGentle ? [-0.5, 0.5, -0.5] : [-1, 1, -1] }
              }
              transition={{
                duration: isHugging ? 0.85 : 3.4,
                repeat: isHugging ? 0 : Infinity,
                ease: MOTION_EASE.wave,
              }}
            >
              <ChibiCoupleSvg
                className="w-56 h-48 sm:w-64 sm:h-52"
                isHugging={isHugging}
              />
            </motion.div>
          </div>

          <div className="mt-3 flex justify-center">
            <button
              type="button"
              onClick={handleOneMoreHug}
              className="min-h-[44px] px-4 py-1.5 rounded-full bg-[#e8a7b5]/35 hover:bg-[#e8a7b5]/55 border border-[#8b1a2b]/45 text-[#5c0f1e] font-typewriter text-xs sm:text-sm flex items-center gap-2 cursor-pointer transition-all active:scale-95"
            >
              <HeartHandshake className="w-4 h-4 text-[#8b1a2b]" />
              <span>One More Hug{hugCount > 0 ? ` (${hugCount})` : ""}</span>
            </button>
          </div>
        </div>
      </motion.div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-4 z-10">
        <PaperButton onClick={onBack} variant="cream" className="px-5 text-sm">
          <span aria-hidden="true">←</span>
          <span>Back</span>
        </PaperButton>
        <PaperButton onClick={onNext} variant="crimson">
          <span>Next</span>
          <span aria-hidden="true">➜</span>
        </PaperButton>
      </div>
    </BackgroundLayer>
  );
};
