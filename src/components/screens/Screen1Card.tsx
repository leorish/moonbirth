import React, { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { useBirthdayConfig } from "../../context/ConfigContext";
import { useFlowerCompanion } from "../../context/FlowerCompanionProvider";
import { calculateBirthdayCountdown, CountdownResult } from "../../utils/countdown";
import { audioEngine, triggerGentleHaptic } from "../../utils/audioEngine";
import { MOTION_EASE, MOTION_SPRING } from "../../utils/motionSystem";
import { BackgroundLayer } from "../ScrapbookPrimitives";
import { PinkPeonySvg, RedLilySvg } from "../SvgIllustrations";

interface Screen1Props {
  onOpen: () => void;
}

export const Screen1Card: React.FC<Screen1Props> = ({ onOpen }) => {
  const { config, effectiveMotionEnabled, animationIntensity } = useBirthdayConfig();
  const { triggerFlowerReaction } = useFlowerCompanion();
  const [countdown, setCountdown] = useState<CountdownResult>(() =>
    calculateBirthdayCountdown(config.birthday, config.birthdayTimezone)
  );
  const [isOpening, setIsOpening] = useState(false);
  const openTimerRef = useRef<number | null>(null);
  const isGentle = animationIntensity === "gentle";

  useEffect(() => {
    setCountdown(calculateBirthdayCountdown(config.birthday, config.birthdayTimezone));
    const timer = window.setInterval(() => {
      setCountdown(calculateBirthdayCountdown(config.birthday, config.birthdayTimezone));
    }, 1000);
    return () => {
      window.clearInterval(timer);
      if (openTimerRef.current !== null) {
        window.clearTimeout(openTimerRef.current);
      }
    };
  }, [config.birthday, config.birthdayTimezone]);

  const handleOpenCard = () => {
    if (isOpening) return;
    triggerGentleHaptic(16);
    audioEngine.startBackground(config.bgMusic);
    audioEngine.playSoftChime();
    triggerFlowerReaction("WEBSITE_OPENED");

    if (!effectiveMotionEnabled) {
      onOpen();
      return;
    }

    setIsOpening(true);
    openTimerRef.current = window.setTimeout(() => {
      openTimerRef.current = null;
      onOpen();
    }, 620);
  };

  const heroChars = Array.from(config.introHeading);
  const nameLine = `${config.girlName} 🤍`;
  const nameChars = Array.from(nameLine);
  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <BackgroundLayer theme="gingham">
      {/* Decorative Corner Botanicals */}
      <div className="pointer-events-none absolute top-14 left-2 sm:left-6 animate-sway opacity-85">
        <RedLilySvg className="w-20 h-20 sm:w-28 sm:h-28" />
      </div>
      <div className="pointer-events-none absolute bottom-4 right-2 sm:right-6 animate-sway opacity-85">
        <PinkPeonySvg className="w-20 h-20 sm:w-28 sm:h-28" />
      </div>

      {/* Antique Gold Stars */}
      {effectiveMotionEnabled && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {[
            { top: "18%", left: "16%", delay: 0 },
            { top: "24%", right: "14%", delay: 0.8 },
            { bottom: "24%", left: "14%", delay: 1.4 },
            { bottom: "20%", right: "18%", delay: 0.4 },
          ].map((pos, i) => (
            <motion.span
              key={i}
              style={pos}
              animate={{
                opacity: isGentle ? [0.35, 0.7, 0.35] : [0.35, 0.9, 0.35],
                scale: isGentle ? [0.92, 1.06, 0.92] : [0.85, 1.15, 0.85],
              }}
              transition={{ duration: 3.4, repeat: Infinity, delay: pos.delay, ease: MOTION_EASE.wave }}
              className="absolute text-[#c9a45c] text-base sm:text-lg select-none"
            >
              ✦
            </motion.span>
          ))}
        </div>
      )}

      {/* India Timezone Birthday Countdown */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: MOTION_EASE.silk }}
        className="mb-6 sm:mb-8 z-10 text-center"
      >
        <div className="inline-flex flex-col sm:flex-row items-center gap-1.5 sm:gap-3 px-4 py-2 rounded-full bg-[#24080e]/85 border border-[#c9a45c]/55 shadow-lg backdrop-blur-xs">
          {countdown.status === "today" ? (
            <span className="font-typewriter text-xs sm:text-sm text-[#f3e6e0] tracking-wide">
              It&apos;s your day today, {config.girlName}! 🎂
            </span>
          ) : countdown.status === "passed" ? (
            <span className="font-typewriter text-xs sm:text-sm text-[#e8a7b5] tracking-wide">
              Hope your 16th was magical.
            </span>
          ) : (
            <>
              <span className="font-typewriter text-xs sm:text-sm text-[#e8a7b5]">
                {countdown.days} {countdown.days === 1 ? "day" : "days"} to your 16th birthday
              </span>
              <span aria-hidden="true" className="hidden sm:inline text-[#c9a45c]">
                ·
              </span>
              <span className="font-typewriter text-xs sm:text-sm text-[#f3e6e0] tabular-nums tracking-wider">
                {pad(countdown.hours)}h : {pad(countdown.minutes)}m : {pad(countdown.seconds)}s
              </span>
            </>
          )}
        </div>
      </motion.div>

      {/* Main Scalloped Cream Birthday Card */}
      <div className="relative flex items-center justify-center w-full max-w-md sm:max-w-lg" style={{ perspective: "1000px" }}>
        {/* Tiny floating hearts around the card */}
        {effectiveMotionEnabled &&
          [
            { x: -150, y: -70, delay: 0 },
            { x: 155, y: -55, delay: 1.1 },
            { x: -140, y: 80, delay: 0.6 },
            { x: 145, y: 75, delay: 1.7 },
          ].map((h, i) => (
            <motion.span
              key={i}
              aria-hidden="true"
              animate={{
                y: isGentle ? [h.y, h.y - 6, h.y] : [h.y, h.y - 12, h.y],
                opacity: [0.45, 0.85, 0.45],
              }}
              transition={{ duration: 3.6, repeat: Infinity, delay: h.delay, ease: MOTION_EASE.wave }}
              style={{ x: h.x }}
              className="hidden sm:block pointer-events-none absolute text-[#e8a7b5] text-sm select-none"
            >
              ♥
            </motion.span>
          ))}

        {/* Paper hearts moving toward camera when opening */}
        {isOpening &&
          [0, 1, 2, 3, 4, 5].map((i) => (
            <motion.span
              key={i}
              aria-hidden="true"
              initial={{ opacity: 0.9, scale: 0.5, x: (i - 2.5) * 35, y: (i % 2 === 0 ? -1 : 1) * 20 }}
              animate={{
                opacity: 0,
                scale: 2.35,
                x: (i - 2.5) * 105,
                y: (i % 2 === 0 ? -1 : 1) * 80,
              }}
              transition={{ duration: 0.62, ease: MOTION_EASE.silk }}
              className="pointer-events-none absolute z-30 text-[#e8a7b5] text-2xl select-none"
            >
              ♥
            </motion.span>
          ))}

        <motion.button
          type="button"
          onClick={handleOpenCard}
          initial={effectiveMotionEnabled ? { opacity: 0, scale: 0.93, rotate: -3.2 } : { opacity: 1, rotate: -1.8 }}
          animate={
            isOpening
              ? { scale: 1.04, rotate: 0, rotateY: -20, opacity: 0.28 }
              : { opacity: 1, scale: 1, rotate: -1.8, rotateY: 0 }
          }
          whileHover={isOpening || !effectiveMotionEnabled ? undefined : { scale: 1.02, rotate: -0.6 }}
          whileTap={{ scale: 0.975 }}
          transition={isOpening ? { duration: 0.58, ease: MOTION_EASE.unfold } : MOTION_SPRING.paper}
          aria-label={`Tap to open ${config.girlName}'s birthday card`}
          className="scalloped-card relative w-full px-7 py-12 sm:px-12 sm:py-16 text-center cursor-pointer group focus-visible:ring-2 focus-visible:ring-[#c9a45c]"
        >
          {/* Masking tape piece at top */}
          <div
            aria-hidden="true"
            className="absolute -top-4 left-1/2 -translate-x-1/2 w-24 h-7 bg-[#d8c49a]/85 border-x border-[#b89f76]/50 -rotate-2 shadow-sm"
          />

          {/* Inner gold hairline border */}
          <div className="border border-[#c9a45c]/75 p-5 sm:p-8 relative">
            <div className="border border-[#8b1a2b]/25 py-6 px-3 sm:px-5">
              <p className="font-serif-italic text-xs sm:text-sm tracking-[0.2em] uppercase text-[#8b1a2b]/80 mb-4">
                December 9 · Sweet Sixteen
              </p>

              {/* Letter-by-letter cursive heading */}
              <h1 className="font-script text-4xl sm:text-6xl leading-tight text-[#5c0f1e] drop-shadow-[0_1px_0_rgba(201,164,92,0.4)] mb-3">
                {heroChars.map((char, idx) => (
                  <motion.span
                    key={idx}
                    initial={effectiveMotionEnabled ? { opacity: 0, y: 5 } : { opacity: 1 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      delay: effectiveMotionEnabled ? 0.12 + idx * (isGentle ? 0.018 : 0.026) : 0,
                      duration: 0.3,
                      ease: MOTION_EASE.silk,
                    }}
                    className="inline-block whitespace-pre"
                  >
                    {char}
                  </motion.span>
                ))}
              </h1>

              <p className="font-script text-3xl sm:text-4xl text-[#a67b2e] mt-2">
                {nameChars.map((char, idx) => (
                  <motion.span
                    key={idx}
                    initial={effectiveMotionEnabled ? { opacity: 0, y: 5 } : { opacity: 1 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      delay: effectiveMotionEnabled
                        ? 0.12 + heroChars.length * (isGentle ? 0.018 : 0.026) + idx * 0.036
                        : 0,
                      duration: 0.3,
                      ease: MOTION_EASE.silk,
                    }}
                    className="inline-block whitespace-pre"
                  >
                    {char}
                  </motion.span>
                ))}
              </p>
            </div>
          </div>

          {/* Crimson Wax Seal on Bottom Corner of Card */}
          <motion.div
            aria-hidden="true"
            animate={
              isOpening
                ? { scale: 1.25, rotate: 24, opacity: 0 }
                : { scale: 1, rotate: 0, opacity: 1 }
            }
            transition={{ duration: 0.34, ease: MOTION_EASE.silk }}
            className="absolute -bottom-4 right-8 w-14 h-14 rounded-full bg-[#8b1a2b] border-2 border-[#5c0f1e] shadow-[0_6px_14px_rgba(0,0,0,0.45)] flex items-center justify-center"
          >
            <span className="text-[#e8a7b5] text-xl">♥</span>
          </motion.div>
        </motion.button>
      </div>

      {/* Tap to Open Cue */}
      <motion.button
        type="button"
        onClick={handleOpenCard}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: effectiveMotionEnabled ? 0.75 : 0.05, duration: 0.45, ease: MOTION_EASE.silk }}
        className="mt-8 min-h-[44px] px-5 py-2 flex items-center gap-2 font-typewriter text-sm sm:text-base text-[#f3e6e0] tracking-wider cursor-pointer animate-pulse hover:text-[#e8a7b5] transition-colors"
      >
        <span>Tap to Open</span>
        <span aria-hidden="true" className="text-[#e8a7b5]">
          ♥
        </span>
      </motion.button>
    </BackgroundLayer>
  );
};
