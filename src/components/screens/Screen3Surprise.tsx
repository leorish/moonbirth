import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X } from "lucide-react";
import { useBirthdayConfig } from "../../context/ConfigContext";
import { useFlowerCompanion } from "../../context/FlowerCompanionProvider";
import { audioEngine, triggerGentleHaptic } from "../../utils/audioEngine";
import { MOTION_EASE, MOTION_SPRING } from "../../utils/motionSystem";
import { BackgroundLayer, PaperButton, ScrapbookPhoto } from "../ScrapbookPrimitives";
import { PostageStampSvg, RedLilySvg, SilverLocketCoverSvg } from "../SvgIllustrations";

interface Screen3Props {
  onBack: () => void;
  onNext: () => void;
}

export const Screen3Surprise: React.FC<Screen3Props> = ({ onBack, onNext }) => {
  const { config, markSecretUnlocked, effectiveMotionEnabled } = useBirthdayConfig();
  const { triggerFlowerReaction } = useFlowerCompanion();
  const [openLockets, setOpenLockets] = useState<{ her: boolean; me: boolean }>({
    her: false,
    me: false,
  });

  const bothOpened = openLockets.her && openLockets.me;

  const setLocketOpen = (key: "her" | "me", value: boolean) => {
    triggerGentleHaptic(10);
    if (value) {
      audioEngine.playSoftChime();
    }
    const next = { ...openLockets, [key]: value };
    setOpenLockets(next);
    if (next.her && next.me) {
      markSecretUnlocked("locketsBothOpen");
      triggerFlowerReaction("SECRET_FOUND", { force: true });
    } else if (value) {
      triggerFlowerReaction("LOCKET_OPENED");
    }
  };

  return (
    <BackgroundLayer theme="velvet">
      <div className="pointer-events-none absolute top-14 left-2 sm:left-6 animate-sway opacity-90">
        <RedLilySvg className="w-20 h-20 sm:w-28 sm:h-28" />
      </div>
      <div className="pointer-events-none absolute bottom-4 right-2 sm:right-6 animate-sway opacity-90 scale-x-[-1]">
        <RedLilySvg className="w-20 h-20 sm:w-28 sm:h-28" />
      </div>

      <motion.h2
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: MOTION_EASE.silk }}
        className="font-script text-4xl sm:text-5xl text-[#f3e6e0] text-center mb-4 sm:mb-8 drop-shadow-[0_3px_12px_rgba(0,0,0,0.6)]"
      >
        I have a little surprise for you
      </motion.h2>

      <div className="w-full flex flex-col lg:flex-row items-center justify-center gap-5 sm:gap-8 lg:gap-12 z-10">
        {/* Left: Two Metallic Silver Heart Lockets */}
        <motion.div
          initial={effectiveMotionEnabled ? { opacity: 0, x: -16 } : { opacity: 1 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.52, ease: MOTION_EASE.silk }}
          className="flex flex-row lg:flex-col items-center gap-6 sm:gap-7"
        >
          {(
            [
              { key: "her" as const, photo: config.herPhoto, tag: "Her" },
              { key: "me" as const, photo: config.mePhoto, tag: "Me" },
            ]
          ).map(({ key, photo, tag }) => {
            const opened = openLockets[key];
            return (
              <div key={key} className="flex flex-col items-center">
                <div
                  className="relative w-32 h-32 sm:w-36 sm:h-36"
                  style={{ perspective: "950px" }}
                >
                  {/* Open Inner Silver Frame + Photo */}
                  <div className="absolute inset-2 rounded-full bg-gradient-to-br from-[#e7ecf1] via-[#b7c2cd] to-[#7c8894] p-2 shadow-[0_14px_30px_rgba(0,0,0,0.65),inset_0_2px_4px_rgba(255,255,255,0.8)] border-2 border-[#f2f5f8] flex flex-col items-center justify-center overflow-hidden">
                    <motion.div
                      animate={{ opacity: opened ? 1 : 0.2, scale: opened ? 1 : 0.9 }}
                      transition={{ duration: 0.42, ease: MOTION_EASE.silk }}
                      className="w-full h-full rounded-full overflow-hidden border-2 border-[#5c0f1e]/60"
                    >
                      <ScrapbookPhoto photo={photo} aspectClass="w-full h-full" />
                    </motion.div>

                    {/* Visible Close button when locket is open */}
                    {opened && (
                      <button
                        type="button"
                        onClick={() => setLocketOpen(key, false)}
                        aria-label={`Close ${tag} locket`}
                        className="absolute -top-1 -right-1 z-20 min-w-[34px] min-h-[34px] rounded-full bg-[#5c0f1e] text-[#f3e6e0] border border-[#c9a45c] flex items-center justify-center shadow-md cursor-pointer hover:bg-[#8b1a2b] transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Hinged Front Silver Heart Cover */}
                  <motion.button
                    type="button"
                    onClick={() => setLocketOpen(key, !opened)}
                    aria-label={opened ? `Close ${tag} heart locket` : `Open ${tag} heart locket`}
                    animate={{
                      rotateY: opened ? -152 : 0,
                      x: opened ? -22 : 0,
                      opacity: opened ? 0.14 : 1,
                    }}
                    transition={{ duration: 0.62, ease: MOTION_EASE.unfold }}
                    style={{ transformOrigin: "left center" }}
                    className={`absolute inset-0 flex items-center justify-center drop-shadow-[0_12px_22px_rgba(0,0,0,0.65)] cursor-pointer ${
                      opened ? "pointer-events-none" : ""
                    }`}
                  >
                    <SilverLocketCoverSvg className="w-32 h-32 sm:w-36 sm:h-36 hover:scale-105 transition-transform" />
                  </motion.button>
                </div>

                <div className="mt-1.5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setLocketOpen(key, !opened)}
                    className="min-h-[36px] px-2 font-handwriting text-lg text-[#e8dcc4] hover:text-[#e8a7b5] cursor-pointer transition-colors"
                  >
                    {opened ? `${photo.label} · Close` : `Tap locket (${tag})`}
                  </button>
                </div>
              </div>
            );
          })}
        </motion.div>

        {/* Center/Right: Vintage Lined Postcard */}
        <motion.div
          initial={effectiveMotionEnabled ? { opacity: 0, y: 18, rotate: 2.2 } : { opacity: 1, rotate: 1.5 }}
          animate={{ opacity: 1, y: 0, rotate: 1.5 }}
          transition={effectiveMotionEnabled ? { ...MOTION_SPRING.paper, delay: 0.14 } : { duration: 0.16 }}
          className="paper-surface relative w-full max-w-lg p-6 sm:p-8 shadow-[0_24px_55px_rgba(0,0,0,0.68)] border border-[#b89f76]"
        >
          <div aria-hidden="true" className="absolute -top-3 left-6 w-16 h-6 bg-[#d6c297]/80 -rotate-12 shadow-sm" />
          <div aria-hidden="true" className="absolute -bottom-3 right-6 w-16 h-6 bg-[#d6c297]/80 -rotate-12 shadow-sm" />

          <div className="border border-[#8b1a2b]/25 p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-12 gap-5 items-stretch">
            <div className="sm:col-span-7 flex flex-col justify-between sm:border-r sm:border-[#8b1a2b]/30 sm:pr-5">
              <span className="font-typewriter text-[11px] uppercase tracking-[0.2em] text-[#8b1a2b]/75">
                Post Card · Sweet XVI
              </span>

              <blockquote className="font-handwriting text-2xl sm:text-3xl leading-snug text-[#4d0d18] my-4">
                &ldquo;{config.postcardQuote}&rdquo;
              </blockquote>

              <p className="font-handwriting text-lg text-[#8b1a2b]">
                — {config.yourName}
              </p>
            </div>

            <div className="sm:col-span-5 flex flex-col justify-between">
              <div className="flex items-start justify-end relative">
                <div
                  aria-hidden="true"
                  className="mr-2 mt-2 w-16 h-16 rounded-full border-2 border-dashed border-[#5c0f1e]/55 flex flex-col items-center justify-center -rotate-12 text-[#5c0f1e]/65 font-typewriter text-[8px] leading-tight text-center"
                >
                  <span>09 DEC</span>
                  <span>2026</span>
                  <span>{config.girlName.toUpperCase()}</span>
                </div>
                <PostageStampSvg className="w-16 h-20 shrink-0" />
              </div>

              <div className="mt-6 space-y-3.5">
                <div className="border-b border-[#5c0f1e]/35 pb-0.5 font-handwriting text-base text-[#3b1219]">
                  To: {config.girlName}
                </div>
                <div className="border-b border-[#5c0f1e]/35 pb-0.5 font-handwriting text-sm text-[#5c0f1e]/80">
                  16th Birthday Keepsake
                </div>
                <div className="border-b border-[#5c0f1e]/35 h-4" />
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Memory Sparkles Note when both lockets are opened */}
      <AnimatePresence>
        {bothOpened && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-6 px-4 py-2 rounded-full bg-[#24080e]/85 border border-[#c9a45c]/55 text-center z-10 shadow-md"
          >
            <p className="font-handwriting text-xl text-[#e8a7b5]">
              ✨ {config.hiddenMessages.locketsBothOpen} ✨
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation */}
      <div className="mt-7 flex flex-wrap items-center justify-center gap-4 z-10">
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
