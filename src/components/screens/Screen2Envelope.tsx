import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { RotateCcw, FastForward, Sparkles, BookOpen } from "lucide-react";
import { getBirthdayShayariDateLabel, getQuoteDisplayText } from "../../config/loveNotesData";
import { useBirthdayConfig } from "../../context/ConfigContext";
import { useFlowerCompanion } from "../../context/FlowerCompanionProvider";
import { audioEngine, triggerGentleHaptic } from "../../utils/audioEngine";
import { MOTION_EASE, MOTION_SPRING } from "../../utils/motionSystem";
import { AccessibleModal } from "../AccessibleModal";
import { BackgroundLayer, PaperButton } from "../ScrapbookPrimitives";
import { LaceTrimSvg, RedLilySvg } from "../SvgIllustrations";

interface Screen2Props {
  onBack: () => void;
  onNext: () => void;
}

export const Screen2Envelope: React.FC<Screen2Props> = ({ onBack, onNext }) => {
  const { config, markSecretUnlocked, effectiveMotionEnabled } = useBirthdayConfig();
  const { triggerFlowerReaction } = useFlowerCompanion();
  const [stage, setStage] = useState<"closed" | "flap" | "unfolded">("closed");
  const [typedCount, setTypedCount] = useState(0);
  const [secretFound, setSecretFound] = useState(false);
  const [showHeartHint, setShowHeartHint] = useState(false);
  const [poetryModalOpen, setPoetryModalOpen] = useState(false);
  const [activePoetryIdx, setActivePoetryIdx] = useState(0);
  const timersRef = useRef<number[]>([]);

  const envelopePoems = ["orig-1", "orig-2", "orig-9"]
    .map((id) => config.originalQuotes.find((q) => q.id === id))
    .filter((q): q is NonNullable<typeof q> => Boolean(q));
  const activePoem = envelopePoems[activePoetryIdx % Math.max(1, envelopePoems.length)];
  const birthdayDateLabel = activePoem?.isBirthdayEvePoem
    ? getBirthdayShayariDateLabel()
    : null;

  const scheduleTimeout = (cb: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      cb();
    }, ms);
    timersRef.current.push(id);
    return id;
  };

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const fullMessage = [
    `Dear ${config.girlName}, My Love,`,
    "",
    ...config.letterText,
    "",
    `Forever yours,`,
    `— ${config.yourName}`,
  ].join("\n");

  const typingDone = typedCount >= fullMessage.length;

  useEffect(() => {
    if (stage !== "unfolded") return;

    if (!effectiveMotionEnabled) {
      setTypedCount(fullMessage.length);
      return;
    }

    let rafId = 0;
    let startTs = 0;
    let cancelled = false;
    const msPerChar = 22;

    const startDelay = window.setTimeout(() => {
      const step = (ts: number) => {
        if (cancelled) return;
        if (!startTs) startTs = ts;
        const targetChars = Math.min(
          fullMessage.length,
          Math.floor((ts - startTs) / msPerChar) + 1
        );
        setTypedCount((prev) => (prev < targetChars ? targetChars : prev));
        if (targetChars < fullMessage.length) {
          rafId = window.requestAnimationFrame(step);
        }
      };
      rafId = window.requestAnimationFrame(step);
    }, 340);

    return () => {
      cancelled = true;
      window.clearTimeout(startDelay);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [stage, fullMessage.length, effectiveMotionEnabled]);

  const handleOpenEnvelope = () => {
    if (stage !== "closed") return;
    triggerGentleHaptic(14);
    audioEngine.playSoftChime();
    triggerFlowerReaction("ENVELOPE_OPENED");
    setStage("flap");
    scheduleTimeout(() => {
      setStage("unfolded");
    }, effectiveMotionEnabled ? 460 : 50);
  };

  const handleReplayLetter = () => {
    setTypedCount(0);
    setStage("flap");
    scheduleTimeout(() => {
      setStage("unfolded");
    }, effectiveMotionEnabled ? 300 : 40);
  };

  const handleTapHiddenHeart = () => {
    triggerGentleHaptic(10);
    audioEngine.playSparkleSound();
    const willReveal = !secretFound;
    setSecretFound(willReveal);
    markSecretUnlocked("letterHeart");
    if (willReveal) {
      triggerFlowerReaction("SECRET_FOUND", {
        text: config.flowerSecrets.hiddenDiscoveredIntro,
        mood: "surprised",
        force: true,
      });
    }
  };

  return (
    <BackgroundLayer theme="damask" withSkirting>
      {/* Subtle lace corners & red lilies */}
      <div className="pointer-events-none fixed top-11 left-0 right-0 z-10 opacity-45">
        <LaceTrimSvg className="w-full h-4 sm:h-5" />
      </div>
      <div className="pointer-events-none absolute top-14 left-2 sm:left-8 animate-sway opacity-90">
        <RedLilySvg className="w-24 h-24 sm:w-32 sm:h-32" />
      </div>
      <div className="pointer-events-none absolute top-14 right-2 sm:right-8 animate-sway opacity-90 scale-x-[-1]">
        <RedLilySvg className="w-24 h-24 sm:w-32 sm:h-32" />
      </div>

      {/* Subtle decorative ink mark */}
      <span
        aria-hidden="true"
        className="pointer-events-none hidden md:block absolute bottom-14 left-12 font-handwriting text-xl text-[#e8a7b5]/40 -rotate-6"
      >
        with all my heart ~
      </span>

      <div className="w-full max-w-xl flex flex-col items-center z-10 pb-8">
        <motion.p
          key={stage === "unfolded" ? "title-open" : "title-closed"}
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: MOTION_EASE.silk }}
          className="font-script text-3xl sm:text-4xl text-[#e8dcc4] mb-4 sm:mb-6 text-center drop-shadow"
        >
          {stage === "unfolded" ? "A Letter For You" : "Tap the envelope to open"}
        </motion.p>

        <div className="relative w-full max-w-md flex flex-col items-center" style={{ perspective: "1100px" }}>
          <AnimatePresence mode="wait" initial={false}>
            {stage !== "unfolded" ? (
              <motion.button
                key="envelope-front"
                type="button"
                onClick={handleOpenEnvelope}
                initial={{ opacity: 0, y: 18, rotate: -1.4 }}
                animate={{
                  opacity: 1,
                  y: stage === "flap" ? 10 : 0,
                  rotate: stage === "flap" ? 0 : -1,
                }}
                exit={{
                  opacity: 0,
                  y: 14,
                  scale: 0.96,
                  transition: { duration: 0.18, ease: MOTION_EASE.exit },
                }}
                whileHover={effectiveMotionEnabled ? { scale: 1.025, y: -2 } : undefined}
                whileTap={{ scale: 0.975 }}
                transition={{ duration: 0.48, ease: MOTION_EASE.silk }}
                aria-label="Open love letter envelope"
                className="relative w-full max-w-[340px] sm:max-w-[390px] aspect-[1.48/1] paper-surface rounded-sm shadow-[0_22px_50px_rgba(0,0,0,0.65)] border border-[#b89f76] cursor-pointer overflow-visible group"
              >
                {/* Cream folded letter top peeking out smoothly as flap opens */}
                <motion.div
                  aria-hidden="true"
                  animate={{
                    y: stage === "flap" ? -26 : 0,
                    opacity: stage === "flap" ? 1 : 0,
                  }}
                  transition={{ duration: 0.38, delay: stage === "flap" ? 0.14 : 0, ease: MOTION_EASE.unfold }}
                  className="pointer-events-none absolute inset-x-5 top-2 h-16 bg-[#f6eedf] border border-[#cbb692] rounded-t-xs shadow-sm"
                />

                <svg
                  viewBox="0 0 360 240"
                  className="relative z-10 w-full h-full"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path d="M0 240 L180 112 L360 240 Z" fill="#dfd0b2" stroke="#bfa67e" strokeWidth="1.5" />
                  <path d="M0 0 L180 130 L0 240 Z" fill="#e5d7bb" stroke="#bfa67e" strokeWidth="1.5" />
                  <path d="M360 0 L180 130 L360 240 Z" fill="#e5d7bb" stroke="#bfa67e" strokeWidth="1.5" />
                </svg>

                {/* 3D Rotating Flap */}
                <motion.div
                  animate={{ rotateX: stage === "flap" ? 168 : 0 }}
                  transition={{ duration: 0.44, ease: MOTION_EASE.unfold }}
                  style={{ transformOrigin: "top center", backfaceVisibility: "hidden" }}
                  className="absolute inset-x-0 top-0 h-[58%] z-20 pointer-events-none"
                >
                  <svg viewBox="0 0 360 140" className="w-full h-full" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M0 0 L180 138 L360 0 Z" fill="#ede2cb" stroke="#b3986e" strokeWidth="1.8" />
                  </svg>
                </motion.div>

                {/* Wax seal gently lifts & dissolves before flap swings */}
                <motion.div
                  animate={
                    stage === "flap"
                      ? { scale: 1.25, opacity: 0, rotate: 22, y: -6 }
                      : { scale: 1, opacity: 1, rotate: 0, y: 0 }
                  }
                  transition={{ duration: 0.28, ease: MOTION_EASE.silk }}
                  className="absolute top-[52%] left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 w-14 h-14 rounded-full bg-[#8b1a2b] border-2 border-[#5c0f1e] shadow-lg flex items-center justify-center group-hover:scale-110 transition-transform"
                >
                  <span className="text-[#e8a7b5] text-xl">♥</span>
                </motion.div>

                <span className="absolute bottom-3 right-4 z-20 font-handwriting text-base text-[#5c0f1e]/80">
                  For {config.girlName}
                </span>
              </motion.button>
            ) : (
              <motion.div
                key="unfolded-letter"
                initial={
                  effectiveMotionEnabled
                    ? { opacity: 0, y: 30, scale: 0.96, rotateX: -14 }
                    : { opacity: 1 }
                }
                animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
                transition={
                  effectiveMotionEnabled
                    ? MOTION_SPRING.paper
                    : { duration: 0.16 }
                }
                style={{ transformOrigin: "top center" }}
                className="relative w-full"
              >
                <div
                  aria-hidden="true"
                  className="mx-auto w-5/6 h-12 bg-[#d6c5a3] border-t border-x border-[#b3986e] rounded-t-sm -mb-4 opacity-85"
                  style={{ clipPath: "polygon(0 100%, 50% 0, 100% 100%)" }}
                />

                {/* Torn-edge cream letter */}
                <div className="torn-top-edge paper-surface relative w-full px-6 pt-8 pb-8 sm:px-9 sm:pt-10 sm:pb-9 shadow-[0_24px_55px_rgba(0,0,0,0.7)] border-x border-b border-[#b89f76]">
                  <pre className="font-typewriter text-sm sm:text-base leading-relaxed text-[#3b1219] whitespace-pre-wrap break-words min-h-[205px]">
                    {fullMessage.slice(0, typedCount)}
                    {!typingDone && (
                      <span className="inline-block w-2 h-4 ml-0.5 bg-[#8b1a2b] animate-pulse align-middle" />
                    )}
                  </pre>

                  {/* Hidden Heart Easter Egg tucked in corner of the letter */}
                  <div className="mt-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={handleTapHiddenHeart}
                        aria-label="Tap tiny hidden heart on letter"
                        title="A tiny hidden heart"
                        className={`min-w-[44px] min-h-[44px] -ml-2 flex items-center justify-center rounded-full hover:text-[#8b1a2b] hover:scale-110 transition-all cursor-pointer ${
                          showHeartHint
                            ? "text-[#8b1a2b] ring-2 ring-[#c9a45c] animate-pulse"
                            : "text-[#8b1a2b]/65"
                        }`}
                      >
                        <span className="text-base">♥</span>
                      </button>

                      {config.enableHiddenHearts && !secretFound && (
                        <button
                          type="button"
                          onClick={() => setShowHeartHint((h) => !h)}
                          className="min-h-[36px] px-2 font-typewriter text-[11px] text-[#8b1a2b]/75 hover:text-[#8b1a2b] underline flex items-center gap-1 cursor-pointer"
                        >
                          <Sparkles className="w-3 h-3" />
                          <span>{showHeartHint ? "Look left ♥" : "Show Hint"}</span>
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {!typingDone ? (
                        <button
                          type="button"
                          onClick={() => setTypedCount(fullMessage.length)}
                          className="min-h-[40px] px-3 py-1 font-typewriter text-xs text-[#8b1a2b] hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <FastForward className="w-3.5 h-3.5" />
                          <span>Skip typing</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleReplayLetter}
                          className="min-h-[40px] px-3 py-1 font-typewriter text-xs text-[#8b1a2b] hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Replay Letter</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Secret handwritten note revealed on tapping the tiny heart */}
                  <AnimatePresence>
                    {secretFound && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.35, ease: MOTION_EASE.silk }}
                        className="mt-2 pt-2 border-t border-dashed border-[#8b1a2b]/30 overflow-hidden"
                      >
                        <p className="font-handwriting text-xl text-[#8b1a2b]">
                          {config.hiddenMessages.letterHeart}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  {/* Subtle hidden link to longer poetry notes */}
                  {typingDone && envelopePoems.length > 0 && (
                    <div className="mt-2 pt-2 border-t border-[#8b1a2b]/15 text-center">
                      <button
                        type="button"
                        onClick={() => {
                          triggerGentleHaptic(8);
                          setPoetryModalOpen(true);
                        }}
                        className="inline-flex items-center gap-1.5 font-serif-italic text-xs sm:text-sm text-[#8b1a2b] hover:text-[#5c0f1e] underline underline-offset-4 cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Tucked inside: Birthday Shayari &amp; Longer Poetry Notes</span>
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Hidden Longer Poetry Notes Modal */}
        <AccessibleModal
          isOpen={poetryModalOpen}
          onClose={() => setPoetryModalOpen(false)}
          ariaLabel="Birthday Shayari and Longer Poetry Notes"
          maxWidthClass="max-w-xl"
        >
          <div className="pr-4">
            <h3 className="font-script text-3xl sm:text-4xl text-[#5c0f1e]">
              Tucked Inside the Envelope
            </h3>
            <div className="flex flex-wrap gap-1.5 my-3">
              {envelopePoems.map((poem, idx) => (
                <button
                  key={poem.id}
                  type="button"
                  onClick={() => setActivePoetryIdx(idx)}
                  className={`px-3 py-1.5 rounded-xs font-typewriter text-xs cursor-pointer transition-colors ${
                    idx === activePoetryIdx
                      ? "bg-[#8b1a2b] text-[#f3e6e0]"
                      : "bg-[#e3d3b6] text-[#3b1219] hover:bg-[#d5c19c]"
                  }`}
                >
                  {poem.title}
                </button>
              ))}
            </div>
            {activePoem && (
              <div className="p-4 sm:p-5 bg-[#faf2e3] border border-[#b89f76] max-h-[55dvh] overflow-y-auto">
                {birthdayDateLabel && (
                  <p className="mb-3 px-2.5 py-1 bg-[#8b1a2b]/10 border border-[#8b1a2b]/30 font-typewriter text-[11px] text-[#5c0f1e] text-center">
                    {birthdayDateLabel}
                  </p>
                )}
                <p className="font-serif-editorial text-sm sm:text-base leading-relaxed text-[#3b1219] whitespace-pre-line">
                  {getQuoteDisplayText(activePoem)}
                </p>
              </div>
            )}
          </div>
        </AccessibleModal>

        {/* Navigation Row */}
        <div className="mt-5 sm:mt-7 flex flex-wrap items-center justify-center gap-4">
          <PaperButton onClick={onBack} variant="cream" className="px-5 text-sm">
            <span aria-hidden="true">←</span>
            <span>Back</span>
          </PaperButton>

          {stage === "unfolded" && typingDone && (
            <PaperButton onClick={onNext} variant="crimson">
              <span>Continue</span>
              <span aria-hidden="true">➜</span>
            </PaperButton>
          )}
        </div>
      </div>
    </BackgroundLayer>
  );
};
