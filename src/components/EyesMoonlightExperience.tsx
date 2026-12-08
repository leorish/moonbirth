import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Moon, Sparkles, X } from "lucide-react";
import { getQuoteDisplayText } from "../config/loveNotesData";
import { useBirthdayConfig } from "../context/ConfigContext";
import { triggerGentleHaptic } from "../utils/audioEngine";
import { MOTION_EASE } from "../utils/motionSystem";
import { ScrapbookPhoto } from "./ScrapbookPrimitives";

const DEVANAGARI_RE = /[\u0900-\u097F]/;

export const EyesMoonlightExperience: React.FC = () => {
  const { config, effectiveMotionEnabled } = useBirthdayConfig();
  const [modalOpen, setModalOpen] = useState(false);
  const [activePhotoMode, setActivePhotoMode] = useState<"twoPanel" | "wordless">("twoPanel");
  const [quoteIdx, setQuoteIdx] = useState(0);

  const twoPanelPhoto =
    config.photos.find((p) => p.id === "photo-eyes-two-panel") || config.photos[8] || config.photos[0];
  const wordlessPhoto =
    config.photos.find((p) => p.id === "photo-wordless") || config.photos[9] || config.photos[0];

  // Original quotes 4 (Eyes - Hindi), 5 (Moon - Hindi), and 7 (Her Eyes - Hinglish)
  const eyeQuotes = ["orig-4", "orig-5", "orig-7"]
    .map((id) => config.originalQuotes.find((q) => q.id === id))
    .filter((q): q is NonNullable<typeof q> => Boolean(q));

  const activeQuote = eyeQuotes[quoteIdx % Math.max(1, eyeQuotes.length)];
  const activeQuoteText = activeQuote ? getQuoteDisplayText(activeQuote) : "";
  const isHindi = DEVANAGARI_RE.test(activeQuoteText);
  const activePhoto = activePhotoMode === "twoPanel" ? twoPanelPhoto : wordlessPhoto;

  const openExperience = (mode: "twoPanel" | "wordless") => {
    triggerGentleHaptic(10);
    setActivePhotoMode(mode);
    setModalOpen(true);
  };

  return (
    <section
      aria-label="Eyes and Moonlight experience"
      className="w-full max-w-5xl mx-auto mt-10 sm:mt-14 z-10"
    >
      <div
        className="relative rounded-sm border border-[#c9a45c]/50 p-6 sm:p-9 overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.72)]"
        style={{
          background:
            "radial-gradient(ellipse at 50% 18%, rgba(232, 220, 196, 0.12) 0%, rgba(92, 15, 30, 0.58) 42%, #140408 100%)",
        }}
      >
        {/* Subtle Moonlight Crescent & Restraint Floral Accent */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-5 right-6 flex items-center gap-2 text-[#e8dcc4]/65"
        >
          <Sparkles className="w-4 h-4 text-[#c9a45c]/70" />
          <Moon className="w-7 h-7 text-[#e8dcc4]/80 fill-[#e8dcc4]/15" strokeWidth={1.4} />
        </div>

        <div className="text-center mb-6">
          <span className="font-typewriter text-[11px] uppercase tracking-[0.26em] text-[#c9a45c]">
            Moonlight &amp; Poetry
          </span>
          <h3 className="font-script text-4xl sm:text-5xl text-[#f3e6e0] mt-1 drop-shadow">
            {config.gallerySettings.eyesMoonlightTitle}
          </h3>
          <p className="font-typewriter text-xs text-[#e8dcc4]/75 mt-1">
            Tap either frame to dim the lights and read the verses written for her eyes
          </p>
        </div>

        {/* Two-Panel Close-Up Eye Frame + Panoramic Wordless Detail */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
          {/* Primary Two-Panel Eye Composition (container animates gently; eyes untouched) */}
          <motion.button
            type="button"
            onClick={() => openExperience("twoPanel")}
            whileHover={effectiveMotionEnabled ? { y: -4 } : undefined}
            transition={{ duration: 0.35, ease: MOTION_EASE.silk }}
            className="md:col-span-7 group relative p-3 sm:p-4 bg-[#f4ead7] border-2 border-[#c9a45c]/80 shadow-[0_18px_40px_rgba(0,0,0,0.65)] cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a45c]"
          >
            <div className="border border-[#5c0f1e]/35 p-1.5 bg-[#1a0509]">
              <ScrapbookPhoto photo={twoPanelPhoto} aspectClass="aspect-[16/10]" />
            </div>
            <div className="mt-2.5 flex items-center justify-between px-1">
              <span className="font-handwriting text-xl text-[#3b1219]">
                The Eyes I Could Write About Forever
              </span>
              <span className="font-typewriter text-[10px] uppercase tracking-wider text-[#8b1a2b] group-hover:underline">
                Tap to Read ✦
              </span>
            </div>
          </motion.button>

          {/* Panoramic Wordless Detail */}
          <motion.button
            type="button"
            onClick={() => openExperience("wordless")}
            whileHover={effectiveMotionEnabled ? { y: -4 } : undefined}
            transition={{ duration: 0.35, ease: MOTION_EASE.silk }}
            className="md:col-span-5 group relative p-3 bg-[#f4ead7] border border-[#b89f76] shadow-[0_16px_34px_rgba(0,0,0,0.6)] cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a45c]"
          >
            <div className="border border-[#5c0f1e]/30 p-1 bg-[#1a0509]">
              <ScrapbookPhoto photo={wordlessPhoto} aspectClass="aspect-[21/9]" />
            </div>
            <p className="font-handwriting text-lg text-[#3b1219] mt-2 text-center">
              Wordless — silence turned into poetry
            </p>
            <p className="font-devanagari text-xs text-[#5c0f1e]/85 text-center mt-1">
              जानलेवा तो उसकी आँखें हैं।
            </p>
          </motion.button>
        </div>
      </div>

      {/* Immersive Dimmed Moonlight Poetry Overlay */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Eyes and Moonlight Poetry Overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModalOpen(false)}
            className="fixed inset-0 z-50 bg-[#080204]/92 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          >
            <motion.div
              initial={effectiveMotionEnabled ? { opacity: 0, scale: 0.94, y: 16 } : { opacity: 1 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={effectiveMotionEnabled ? { opacity: 0, scale: 0.95 } : { opacity: 0 }}
              transition={{ duration: 0.45, ease: MOTION_EASE.silk }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl paper-surface border-2 border-[#c9a45c] p-5 sm:p-8 shadow-[0_28px_80px_rgba(0,0,0,0.85)] overflow-hidden"
            >
              {/* Subtle moving warm candlelight sheen on the surrounding paper (not over the photo) */}
              {effectiveMotionEnabled && (
                <motion.div
                  aria-hidden="true"
                  animate={{ x: ["-40%", "120%"] }}
                  transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}
                  className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-[#fff9ea]/35 to-transparent -skew-x-12"
                />
              )}

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close moonlight poetry view"
                className="absolute top-3 right-3 z-20 min-w-[38px] min-h-[38px] rounded-full bg-[#5c0f1e] text-[#f3e6e0] border border-[#c9a45c] flex items-center justify-center cursor-pointer hover:bg-[#8b1a2b] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="relative z-10">
                <p className="font-typewriter text-[11px] uppercase tracking-[0.22em] text-[#8b1a2b] text-center mb-3">
                  ☾ The Eyes I Could Write About Forever
                </p>

                {/* Original untouched photograph inside vintage border */}
                <div className="p-2 bg-[#1a0509] border border-[#c9a45c]/75 shadow-lg mb-5">
                  <ScrapbookPhoto
                    photo={{ ...activePhoto, objectFit: "contain" }}
                    aspectClass={activePhotoMode === "wordless" ? "aspect-[21/9]" : "aspect-[16/10]"}
                  />
                </div>

                {/* Verse Card */}
                <div className="border border-[#8b1a2b]/25 bg-[#faf3e4]/80 p-4 sm:p-6 text-center">
                  <p
                    className={`leading-relaxed text-[#3b1219] whitespace-pre-line ${
                      isHindi
                        ? "font-devanagari text-base sm:text-lg"
                        : "font-serif-italic text-base sm:text-lg"
                    }`}
                  >
                    {activeQuoteText}
                  </p>
                </div>

                {/* Verse & Photo Switcher */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {eyeQuotes.map((q, idx) => (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setQuoteIdx(idx)}
                        className={`px-3 py-1.5 rounded-xs font-typewriter text-xs cursor-pointer transition-colors ${
                          idx === quoteIdx
                            ? "bg-[#8b1a2b] text-[#f3e6e0]"
                            : "bg-[#e3d3b6] text-[#3b1219] hover:bg-[#d5c19c]"
                        }`}
                      >
                        {q.title}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-1.5 rounded-xs bg-[#5c0f1e] text-[#f3e6e0] font-typewriter text-xs cursor-pointer hover:bg-[#8b1a2b]"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
