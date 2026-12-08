import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronLeft, ChevronRight, Download, RefreshCw, X, Check } from "lucide-react";
import { PhotoItem } from "../config/birthdayConfig";
import { useBirthdayConfig } from "../context/ConfigContext";
import { triggerGentleHaptic } from "../utils/audioEngine";
import { exportPolaroidCardPng } from "../utils/canvasExports";
import { getLightboxSlideVariants, MOTION_EASE } from "../utils/motionSystem";
import { ScrapbookPhoto } from "./ScrapbookPrimitives";

interface PolaroidLightboxProps {
  photos: PhotoItem[];
  activeIndex: number | null;
  onChangeIndex: (nextIndex: number) => void;
  onClose: () => void;
  /** Optional resolver to look up a linked quote by photo.quoteId. */
  resolveBackQuote?: (photo: PhotoItem) => string | undefined;
}

const DEVANAGARI_RE = /[\u0900-\u097F]/;

export const PolaroidLightbox: React.FC<PolaroidLightboxProps> = ({
  photos,
  activeIndex,
  onChangeIndex,
  onClose,
  resolveBackQuote,
}) => {
  const { effectiveMotionEnabled } = useBirthdayConfig();
  const [slideDir, setSlideDir] = useState(1);
  const [flipped, setFlipped] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">("idle");
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const pointerDragStartRef = useRef<number | null>(null);

  const isOpen = activeIndex !== null && photos.length > 0 && activeIndex < photos.length;
  const current = isOpen ? photos[activeIndex] : null;
  const variants = getLightboxSlideVariants(!effectiveMotionEnabled);

  useEffect(() => {
    setFlipped(false);
    setSaveState("idle");
  }, [activeIndex]);

  useEffect(() => {
    if (!isOpen || activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") {
        setSlideDir(-1);
        onChangeIndex((activeIndex - 1 + photos.length) % photos.length);
      }
      if (e.key === "ArrowRight") {
        setSlideDir(1);
        onChangeIndex((activeIndex + 1) % photos.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, activeIndex, photos.length, onChangeIndex, onClose]);

  if (!isOpen || !current || activeIndex === null) return null;

  const goPrev = () => {
    triggerGentleHaptic(6);
    setSlideDir(-1);
    onChangeIndex((activeIndex - 1 + photos.length) % photos.length);
  };

  const goNext = () => {
    triggerGentleHaptic(6);
    setSlideDir(1);
    onChangeIndex((activeIndex + 1) % photos.length);
  };

  const handleSave = async () => {
    if (saveState === "saving") return;
    triggerGentleHaptic(12);
    setSaveState("saving");
    const res = await exportPolaroidCardPng(current);
    setSaveState(res.ok ? "saved" : "idle");
    if (res.ok) {
      window.setTimeout(() => setSaveState("idle"), 2200);
    }
  };

  const reverseText = resolveBackQuote?.(current) || current.backNote || current.caption;
  const isHindiReverse = DEVANAGARI_RE.test(reverseText);
  const aspectClass =
    current.aspectMode === "landscape"
      ? "aspect-[16/10]"
      : current.aspectMode === "square"
      ? "aspect-square"
      : "aspect-[4/5]";

  return (
    <AnimatePresence>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={`Photograph viewer: ${current.caption || current.label}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 bg-[#0d0306]/90 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-6"
      >
        {/* Top bar */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-2xl flex items-center justify-between mb-3 text-[#e8dcc4]"
        >
          <span className="font-typewriter text-xs tracking-widest uppercase text-[#e8a7b5]">
            {activeIndex + 1} / {photos.length} · {current.locationOrTitle || current.label}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close photograph viewer"
            className="min-w-[40px] min-h-[40px] rounded-full bg-[#24080e] border border-[#c9a45c]/60 text-[#f3e6e0] hover:bg-[#5c0f1e] flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Main Swipeable Polaroid Stage */}
        <div
          onClick={(e) => e.stopPropagation()}
          onTouchStart={(e) => {
            const t = e.touches[0];
            touchStartRef.current = { x: t.clientX, y: t.clientY };
          }}
          onTouchEnd={(e) => {
            if (!touchStartRef.current) return;
            const t = e.changedTouches[0];
            const dx = t.clientX - touchStartRef.current.x;
            const dy = t.clientY - touchStartRef.current.y;
            touchStartRef.current = null;
            // Prevent accidental horizontal swipe while vertically scrolling
            if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.35) {
              if (dx < 0) goNext();
              else goPrev();
            }
          }}
          onPointerDown={(e) => {
            if (e.pointerType === "mouse") pointerDragStartRef.current = e.clientX;
          }}
          onPointerUp={(e) => {
            if (e.pointerType === "mouse" && pointerDragStartRef.current !== null) {
              const dx = e.clientX - pointerDragStartRef.current;
              pointerDragStartRef.current = null;
              if (Math.abs(dx) > 65) {
                if (dx < 0) goNext();
                else goPrev();
              }
            }
          }}
          className="relative w-full max-w-xl flex items-center justify-center"
        >
          {/* Prev Button */}
          {photos.length > 1 && (
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous photograph"
              className="hidden sm:flex absolute -left-14 min-w-[44px] min-h-[44px] rounded-full bg-[#24080e]/90 border border-[#c9a45c]/60 text-[#f3e6e0] hover:bg-[#8b1a2b] items-center justify-center cursor-pointer shadow-lg transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}

          <AnimatePresence mode="wait" custom={slideDir}>
            <motion.div
              key={current.id}
              custom={slideDir}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              style={{ perspective: "1200px" }}
              className="w-full max-w-md"
            >
              <motion.div
                animate={{ rotateY: flipped ? 180 : 0 }}
                transition={{
                  duration: effectiveMotionEnabled ? 0.6 : 0.08,
                  ease: MOTION_EASE.unfold,
                }}
                className="relative w-full preserve-3d"
              >
                {/* FRONT */}
                <div
                  style={{ backgroundColor: current.paperColor || "#f6efe2" }}
                  className="polaroid-paper relative p-3.5 pb-12 sm:p-4 sm:pb-14 border border-[#cbb692] shadow-[0_24px_60px_rgba(0,0,0,0.78)] backface-hidden"
                >
                  <div className="relative overflow-hidden border border-[#3b1219]/15 bg-[#1c070b] max-h-[60dvh]">
                    <ScrapbookPhoto
                      photo={{ ...current, objectFit: current.objectFit || "cover" }}
                      aspectClass={aspectClass}
                    />
                  </div>
                  <p className="font-handwriting text-2xl sm:text-3xl text-[#3b1219] text-center mt-4 leading-snug">
                    {current.caption || current.label}
                  </p>
                </div>

                {/* BACK */}
                <div
                  style={{
                    backgroundColor: current.paperColor || "#efe2c8",
                    transform: "rotateY(180deg)",
                  }}
                  className="polaroid-paper absolute inset-0 p-6 sm:p-8 border border-[#b89f76] shadow-[0_24px_60px_rgba(0,0,0,0.78)] flex flex-col items-center justify-center text-center backface-hidden"
                >
                  <div className="w-full h-full border border-[#8b1a2b]/30 p-5 flex flex-col items-center justify-center overflow-y-auto">
                    <span className="font-typewriter text-xs uppercase tracking-[0.22em] text-[#8b1a2b] mb-3">
                      Back of Polaroid
                    </span>
                    <p
                      className={`leading-relaxed text-[#3b1219] whitespace-pre-line ${
                        isHindiReverse
                          ? "font-devanagari text-base sm:text-lg"
                          : "font-handwriting text-2xl sm:text-3xl"
                      }`}
                    >
                      “{reverseText}”
                    </p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </AnimatePresence>

          {/* Next Button */}
          {photos.length > 1 && (
            <button
              type="button"
              onClick={goNext}
              aria-label="Next photograph"
              className="hidden sm:flex absolute -right-14 min-w-[44px] min-h-[44px] rounded-full bg-[#24080e]/90 border border-[#c9a45c]/60 text-[#f3e6e0] hover:bg-[#8b1a2b] items-center justify-center cursor-pointer shadow-lg transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Bottom Action Controls */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="mt-4 flex flex-wrap items-center justify-center gap-2.5"
        >
          {photos.length > 1 && (
            <button
              type="button"
              onClick={goPrev}
              className="sm:hidden min-h-[40px] px-3 py-1.5 rounded-sm bg-[#24080e] border border-[#c9a45c]/55 text-[#f3e6e0] font-typewriter text-xs flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Prev</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              triggerGentleHaptic(8);
              setFlipped((f) => !f);
            }}
            className="min-h-[40px] px-4 py-1.5 rounded-sm bg-[#5c0f1e] border border-[#c9a45c]/70 text-[#f3e6e0] hover:bg-[#8b1a2b] font-typewriter text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#e8a7b5]" />
            <span>{flipped ? "Show Photograph" : "Turn Me Over"}</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={saveState === "saving"}
            className="min-h-[40px] px-4 py-1.5 rounded-sm bg-[#e8dcc4] border border-[#b89f76] text-[#3b1219] hover:bg-[#f4ead7] font-typewriter text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            {saveState === "saved" ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#5c0f1e]" />
                <span>Saved!</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5 text-[#8b1a2b]" />
                <span>{saveState === "saving" ? "Preparing..." : "Save This Memory"}</span>
              </>
            )}
          </button>

          {photos.length > 1 && (
            <button
              type="button"
              onClick={goNext}
              className="sm:hidden min-h-[40px] px-3 py-1.5 rounded-sm bg-[#24080e] border border-[#c9a45c]/55 text-[#f3e6e0] font-typewriter text-xs flex items-center gap-1 cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
