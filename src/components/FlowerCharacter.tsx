import React, { useId } from "react";
import { motion, AnimatePresence } from "motion/react";
import { FlowerMood } from "../config/birthdayConfig";
import { useBirthdayConfig } from "../context/ConfigContext";
import { MOTION_EASE, MOTION_SPRING } from "../utils/motionSystem";
import { getFlowerMoodAnimation } from "./FlowerAnimations";

interface FlowerCharacterProps {
  mood: FlowerMood;
  isReacting: boolean;
  showExpressions: boolean;
  bloomLevel?: number;
  reducedMotion?: boolean;
  className?: string;
}

/**
 * Refined Cherry-Blossom Flower Companion SVG:
 * - Outer wrapper sustains uninterrupted organic idle breathing/sway.
 * - Inner layer executes interruptible mood spring reactions cleanly.
 * - Default state is pure botanical pale-pink/white layered cherry blossom with golden center.
 */
export const FlowerCharacter: React.FC<FlowerCharacterProps> = React.memo(({
  mood,
  isReacting,
  showExpressions,
  bloomLevel = 1,
  reducedMotion = false,
  className = "w-24 h-28",
}) => {
  const { animationIntensity } = useBirthdayConfig();
  const isGentle = animationIntensity === "gentle";
  const uid = useId().replace(/:/g, "");
  const gradOuter = `cb-outer-${uid}`;
  const gradInner = `cb-inner-${uid}`;
  const gradGlow = `cb-glow-${uid}`;

  const showFaceOverlay =
    showExpressions && ((isReacting && mood !== "idle") || mood === "sleeping");

  const petalSpread =
    mood === "sleeping"
      ? 0.86
      : mood === "surprised" || mood === "excited" || mood === "emotional"
      ? 1.12
      : 0.98 + Math.min(3, bloomLevel) * 0.03;

  const isGlowing =
    mood === "happy" ||
    mood === "excited" ||
    mood === "emotional" ||
    bloomLevel >= 3;

  const isDrooping = mood === "dramatic" || mood === "shy";

  return (
    <motion.div
      animate={
        reducedMotion
          ? undefined
          : mood === "sleeping"
          ? { rotate: [-2, 1.5, -2], y: [0, 2, 0] }
          : {
              rotate: isGentle ? [-1.4, 1.4, -1.4] : [-2.2, 2.2, -2.2],
              y: isGentle ? [0, -2, 0] : [0, -3.5, 0],
            }
      }
      transition={{ duration: 4.8, repeat: Infinity, ease: MOTION_EASE.wave }}
      className={`relative select-none ${className}`}
    >
      <motion.div
        animate={getFlowerMoodAnimation(mood, reducedMotion)}
        className="relative w-full h-full"
      >
        {/* Floating reaction micro-particles (reduced in gentle mode, omitted in reduced) */}
        {!reducedMotion && isReacting && (mood === "happy" || mood === "excited") && (
          <div aria-hidden="true" className="pointer-events-none absolute -top-2 inset-x-0 flex justify-center">
            {(isGentle ? [0] : [-14, 0, 15]).map((xOffset, idx) => (
              <motion.span
                key={`${mood}-${idx}`}
                initial={{ opacity: 0.95, y: 8, x: xOffset, scale: 0.6 }}
                animate={{ opacity: 0, y: -22 - idx * 4, scale: 1.12 }}
                transition={{ duration: 1.05, delay: idx * 0.11, ease: MOTION_EASE.silk }}
                className="absolute text-[#e8a7b5] text-xs drop-shadow"
              >
                ♥
              </motion.span>
            ))}
          </div>
        )}

        {!reducedMotion && !isGentle && isReacting && (mood === "excited" || mood === "emotional") && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            {[-18, 20].map((xOff, idx) => (
              <motion.span
                key={`petal-${idx}`}
                initial={{ opacity: 0.9, y: 12, x: xOff, rotate: 0 }}
                animate={{ opacity: 0, y: 40, x: xOff + (idx === 0 ? -12 : 12), rotate: 85 }}
                transition={{ duration: 1.35, delay: idx * 0.16, ease: MOTION_EASE.silk }}
                className="absolute left-1/2 top-4 w-2.5 h-1.5 rounded-full bg-[#f7d8e0]/90"
              />
            ))}
          </div>
        )}

      {!reducedMotion && mood === "sleeping" && (
        <motion.span
          aria-hidden="true"
          animate={{ opacity: [0.3, 0.85, 0.3], y: [0, -6, 0] }}
          transition={{ duration: 2.8, repeat: Infinity }}
          className="pointer-events-none absolute -top-1 right-2 font-handwriting text-xs text-[#e8dcc4]/80"
        >
          z
        </motion.span>
      )}

      <svg viewBox="0 0 120 138" className="w-full h-full overflow-visible" aria-hidden="true">
        <defs>
          <radialGradient id={gradOuter} cx="50%" cy="68%" r="68%">
            <stop offset="0%" stopColor="#fff9fb" />
            <stop offset="52%" stopColor="#f9d8e2" />
            <stop offset="100%" stopColor="#e69cb0" />
          </radialGradient>
          <radialGradient id={gradInner} cx="50%" cy="72%" r="65%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
            <stop offset="65%" stopColor="#fce7ee" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#f0b6c6" stopOpacity="0.82" />
          </radialGradient>
          <radialGradient id={gradGlow} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f7dfa0" stopOpacity="0.6" />
            <stop offset="55%" stopColor="#e8a7b5" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#e8a7b5" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Warm ambient glow during luminous moods */}
        <circle
          cx="60"
          cy="52"
          r={isGlowing ? 44 : 34}
          fill={`url(#${gradGlow})`}
          opacity={isGlowing ? 0.95 : 0.45}
        />

        {/* Delicate curved brown cherry stem + green leaves */}
        <motion.g
          animate={
            isDrooping && !reducedMotion
              ? { rotate: 8, y: 3 }
              : { rotate: 0, y: 0 }
          }
          style={{ transformOrigin: "60px 124px" }}
          transition={{ duration: 0.5 }}
        >
          <path
            d="M60 126 C57 104, 65 82, 60 56"
            stroke="#5c3627"
            strokeWidth="4.2"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M60 126 C58 104, 64 82, 60 56"
            stroke="#7d4e3b"
            strokeWidth="1.5"
            strokeLinecap="round"
            fill="none"
            opacity="0.7"
          />

          {/* Small sage-green leaves */}
          <path
            d="M60 98 C44 92, 34 84, 38 77 C45 78, 55 86, 60 98 Z"
            fill="#4d6d49"
            stroke="#344e31"
            strokeWidth="1"
          />
          <path d="M58 96 Q48 88 41 80" stroke="#7ea078" strokeWidth="0.8" fill="none" />

          <path
            d="M61 88 C74 82, 83 75, 79 68 C73 69, 65 76, 61 88 Z"
            fill="#567a51"
            stroke="#344e31"
            strokeWidth="1"
          />
          <path d="M63 86 Q71 78 77 71" stroke="#8ab084" strokeWidth="0.8" fill="none" />

          {/* Calyx sepals behind blossom */}
          <g transform="translate(60, 52)">
            {[0, 72, 144, 216, 288].map((deg) => (
              <path
                key={`sepal-${deg}`}
                d="M0 0 L-4 -14 L0 -18 L4 -14 Z"
                fill="#5e2432"
                transform={`rotate(${deg + 36})`}
                opacity="0.85"
              />
            ))}
          </g>

          {/* 5-Petal Layered Cherry Blossom */}
          <motion.g
            animate={{ scale: petalSpread }}
            transition={MOTION_SPRING.botanical}
            style={{ transformOrigin: "60px 52px" }}
          >
            {/* Back/outer petal layer with cherry-blossom notch */}
            {[0, 72, 144, 216, 288].map((angle, i) => (
              <g key={`outer-p-${i}`} transform={`translate(60, 52) rotate(${angle})`}>
                <path
                  d="M0 0 C-13 -10, -21 -28, -9 -40 C-4 -44, -1.5 -39, 0 -35 C1.5 -39, 4 -44, 9 -40 C21 -28, 13 -10, 0 0 Z"
                  fill={`url(#${gradOuter})`}
                  stroke="#d9899f"
                  strokeWidth="0.85"
                />
                {/* Delicate translucent inner petal highlight */}
                <path
                  d="M0 -3 C-7 -12, -11 -24, -4 -33 C-1 -31, 1 -31, 4 -33 C11 -24, 7 -12, 0 -3 Z"
                  fill={`url(#${gradInner})`}
                  opacity="0.85"
                />
                {/* Fine botanical veins */}
                <path
                  d="M0 -5 L0 -26 M0 -11 L-5 -21 M0 -11 L5 -21"
                  stroke="#d9899f"
                  strokeWidth="0.55"
                  opacity="0.5"
                  strokeLinecap="round"
                />
              </g>
            ))}

            {/* Warm crimson-pink center tint + golden stamens */}
            <circle cx="60" cy="52" r="10.5" fill="#9c2440" opacity="0.22" />
            <circle cx="60" cy="52" r="7.2" fill="#e6b868" opacity="0.92" />
            <circle cx="60" cy="52" r="4.8" fill="#f7dfa0" />

            {/* Golden radial stamen filaments */}
            {Array.from({ length: 10 }).map((_, idx) => {
              const rad = (idx * 36 * Math.PI) / 180;
              const x2 = 60 + Math.cos(rad) * 14.5;
              const y2 = 52 + Math.sin(rad) * 14.5;
              return (
                <g key={`stamen-${idx}`}>
                  <line
                    x1="60"
                    y1="52"
                    x2={x2}
                    y2={y2}
                    stroke="#c9a45c"
                    strokeWidth="0.75"
                    opacity="0.85"
                  />
                  <circle cx={x2} cy={y2} r="1.2" fill="#f5dca0" />
                </g>
              );
            })}

            {/* Tiny golden pollen sparkles */}
            <circle cx="24" cy="24" r="1.4" fill="#f4d58d" opacity="0.75" />
            <circle cx="96" cy="28" r="1.2" fill="#f4d58d" opacity="0.7" />
            <circle cx="92" cy="72" r="1.1" fill="#e8a7b5" opacity="0.7" />

            {/* ==============================================================
                SUBTLE REACTION-ONLY FACIAL EXPRESSION OVERLAY
                Appears gently only during reactions / sleep when toggled ON
                ============================================================== */}
            <AnimatePresence mode="wait">
              {showFaceOverlay && (
                <motion.g
                  key={`face-${mood}`}
                  initial={{ opacity: 0, scale: 0.88 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.88 }}
                  transition={{ duration: 0.2, ease: MOTION_EASE.silk }}
                >
                  {/* Soft rosy cheeks (stronger on shy / happy) */}
                  {(mood === "shy" || mood === "happy" || mood === "excited" || mood === "laughing") && (
                    <>
                      <ellipse cx="49.5" cy="54.8" rx="3.4" ry="1.8" fill="#d9647f" opacity={mood === "shy" ? 0.55 : 0.35} />
                      <ellipse cx="70.5" cy="54.8" rx="3.4" ry="1.8" fill="#d9647f" opacity={mood === "shy" ? 0.55 : 0.35} />
                    </>
                  )}

                  {/* Eyes per mood */}
                  {mood === "happy" || mood === "laughing" ? (
                    <>
                      <path d="M52 51 Q54.5 48.2 57 51" stroke="#3b1219" strokeWidth="1.4" strokeLinecap="round" fill="none" />
                      <path d="M63 51 Q65.5 48.2 68 51" stroke="#3b1219" strokeWidth="1.4" strokeLinecap="round" fill="none" />
                    </>
                  ) : mood === "shy" || mood === "emotional" || mood === "sleeping" ? (
                    <>
                      <path d="M52 50.8 Q54.5 52.8 57 50.8" stroke="#3b1219" strokeWidth="1.35" strokeLinecap="round" fill="none" />
                      <path d="M63 50.8 Q65.5 52.8 68 50.8" stroke="#3b1219" strokeWidth="1.35" strokeLinecap="round" fill="none" />
                    </>
                  ) : mood === "dramatic" ? (
                    <>
                      <line x1="52" y1="50.5" x2="57" y2="51.2" stroke="#3b1219" strokeWidth="1.4" strokeLinecap="round" />
                      <line x1="63" y1="51.2" x2="68" y2="50.5" stroke="#3b1219" strokeWidth="1.4" strokeLinecap="round" />
                    </>
                  ) : mood === "surprised" ? (
                    <>
                      <circle cx="54.5" cy="50.5" r="1.8" fill="#3b1219" />
                      <circle cx="65.5" cy="50.5" r="1.8" fill="#3b1219" />
                    </>
                  ) : (
                    // Excited / default reaction eyes with tiny sparkle glint
                    <>
                      <circle cx="54.5" cy="50.5" r="1.65" fill="#3b1219" />
                      <circle cx="65.5" cy="50.5" r="1.65" fill="#3b1219" />
                      <circle cx="54" cy="49.9" r="0.6" fill="#fff" />
                      <circle cx="65" cy="49.9" r="0.6" fill="#fff" />
                    </>
                  )}

                  {/* Tiny mouth */}
                  {mood === "surprised" ? (
                    <circle cx="60" cy="55.3" r="1.35" fill="none" stroke="#3b1219" strokeWidth="1.2" />
                  ) : mood === "dramatic" ? (
                    <path d="M58 55.8 Q60 54.4 62 55.8" stroke="#3b1219" strokeWidth="1.25" strokeLinecap="round" fill="none" />
                  ) : mood === "sleeping" ? (
                    <path d="M59 55.2 L61 55.2" stroke="#3b1219" strokeWidth="1.15" strokeLinecap="round" />
                  ) : (
                    <path d="M57.5 54.3 Q60 56.6 62.5 54.3" stroke="#3b1219" strokeWidth="1.3" strokeLinecap="round" fill="none" />
                  )}
                </motion.g>
              )}
            </AnimatePresence>
          </motion.g>
        </motion.g>
      </svg>
      </motion.div>
    </motion.div>
  );
});
FlowerCharacter.displayName = "FlowerCharacter";
