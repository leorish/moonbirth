import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles } from "lucide-react";
import { PhotoItem } from "../config/birthdayConfig";
import { useBirthdayConfig } from "../context/ConfigContext";
import { triggerGentleHaptic } from "../utils/audioEngine";
import { MOTION_EASE, MOTION_SPRING } from "../utils/motionSystem";
import { InteractivePolaroid } from "./InteractivePolaroid";

interface LittlePrachiMemoryProps {
  onOpenPhoto?: (photo: PhotoItem) => void;
}

export const LittlePrachiMemory: React.FC<LittlePrachiMemoryProps> = ({
  onOpenPhoto,
}) => {
  const { config, effectiveMotionEnabled } = useBirthdayConfig();
  const [expanded, setExpanded] = useState(false);

  const childhoodPhoto =
    config.photos.find((p) => p.id === "photo-little-prachi") || config.photos[0];
  const nowPhoto =
    config.photos.find((p) => p.id === "photo-silver-wide") ||
    config.photos[3] ||
    config.photos[0];

  const handleToggle = () => {
    triggerGentleHaptic(10);
    setExpanded((prev) => !prev);
  };

  return (
    <section
      aria-label="Little Prachi then and now memory"
      className="w-full max-w-4xl mx-auto mt-10 sm:mt-14 z-10"
    >
      <div className="relative rounded-sm bg-[#24070e]/90 border border-[#c9a45c]/50 p-6 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.65)] text-center">
        <span className="inline-flex items-center gap-1.5 font-typewriter text-[11px] uppercase tracking-[0.24em] text-[#c9a45c]">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Then &amp; Now</span>
        </span>
        <h3 className="font-script text-4xl sm:text-5xl text-[#f3e6e0] mt-1">
          {config.gallerySettings.littlePrachiTitle}
        </h3>
        <p className="font-typewriter text-xs text-[#e8dcc4]/80 mt-1 mb-6">
          {expanded
            ? "Two real chapters, side by side — tap the button below to tuck it back"
            : "Tap Little Prachi's Polaroid to reveal the next chapter beside her"}
        </p>

        {/* Physical Card Movement: One small taped Polaroid -> Two genuine portraits side by side */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-8">
          <motion.div
            layout={effectiveMotionEnabled ? "position" : false}
            transition={MOTION_SPRING.paper}
            className={expanded ? "w-full max-w-[260px]" : "w-full max-w-[220px]"}
          >
            <InteractivePolaroid
              photo={childhoodPhoto}
              rotation={expanded ? -3 : -2}
              onOpen={() => {
                if (!expanded) handleToggle();
                else onOpenPhoto?.(childhoodPhoto);
              }}
              showSaveButton={expanded}
            />
          </motion.div>

          <AnimatePresence>
            {expanded && (
              <motion.div
                key="then-and-now-present"
                initial={
                  effectiveMotionEnabled
                    ? { opacity: 0, x: 24, scale: 0.92, rotate: 5 }
                    : { opacity: 1 }
                }
                animate={{ opacity: 1, x: 0, scale: 1, rotate: 2.5 }}
                exit={
                  effectiveMotionEnabled
                    ? { opacity: 0, x: 18, scale: 0.92 }
                    : { opacity: 0 }
                }
                transition={{ duration: 0.5, ease: MOTION_EASE.silk }}
                className="w-full max-w-[260px]"
              >
                <InteractivePolaroid
                  photo={nowPhoto}
                  rotation={2.5}
                  onOpen={onOpenPhoto}
                  showSaveButton
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Handwritten Message Revealed on Tap */}
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.42, ease: MOTION_EASE.silk }}
              className="mt-6 max-w-xl mx-auto paper-surface px-5 py-4 border border-[#b89f76] shadow-md"
            >
              <p className="font-handwriting text-2xl sm:text-3xl text-[#4d0d18] leading-snug">
                “Some stories begin with a tiny smile, and somehow become an entire world.”
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-5">
          <button
            type="button"
            onClick={handleToggle}
            className="min-h-[40px] px-5 py-2 rounded-sm bg-[#8b1a2b] hover:bg-[#a11f34] border border-[#c9a45c]/70 text-[#f3e6e0] font-typewriter text-xs cursor-pointer transition-colors shadow-md"
          >
            {expanded ? "Fold Back to Little Prachi" : "Reveal Then & Now ♥"}
          </button>
        </div>
      </div>
    </section>
  );
};
