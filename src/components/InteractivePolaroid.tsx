import React, { useState } from "react";
import { motion } from "motion/react";
import { Download, RefreshCw } from "lucide-react";
import { PhotoItem } from "../config/birthdayConfig";
import { useBirthdayConfig } from "../context/ConfigContext";
import { triggerGentleHaptic } from "../utils/audioEngine";
import { exportPolaroidCardPng } from "../utils/canvasExports";
import { MOTION_EASE, MOTION_SPRING } from "../utils/motionSystem";
import { ScrapbookPhoto } from "./ScrapbookPrimitives";

export interface InteractivePolaroidProps {
  photo: PhotoItem;
  /** Optional override quote shown on the reverse side when flipped. */
  backQuote?: string;
  /** Optional custom rotation in degrees (falls back to photo.rotation). */
  rotation?: number;
  /** Index for gentle staggered entrance. */
  index?: number;
  /** Called when the user taps the photo front to inspect it in the viewer. */
  onOpen?: (photo: PhotoItem) => void;
  /** Show the "Turn Me Over" flip control. */
  showFlipButton?: boolean;
  /** Show the "Save This Memory" local PNG download control. */
  showSaveButton?: boolean;
  /** Compact sizing for moodboards or side accents. */
  compact?: boolean;
  /** Optional extra className for container positioning/width. */
  className?: string;
}

const DEVANAGARI_RE = /[\u0900-\u097F]/;

export const InteractivePolaroid: React.FC<InteractivePolaroidProps> = ({
  photo,
  backQuote,
  rotation,
  index = 0,
  onOpen,
  showFlipButton = true,
  showSaveButton = false,
  compact = false,
  className = "",
}) => {
  const { effectiveMotionEnabled, animationIntensity } = useBirthdayConfig();
  const [isFlipped, setIsFlipped] = useState(false);
  const [saving, setSaving] = useState(false);
  const isGentle = animationIntensity === "gentle";

  const rot = rotation ?? photo.rotation ?? (index % 2 === 0 ? -2 : 2);
  const tape = photo.tapeStyle ?? "masking";
  const reverseText = backQuote || photo.backNote || photo.caption;
  const isHindiReverse = DEVANAGARI_RE.test(reverseText);

  const aspectClass =
    photo.aspectMode === "landscape"
      ? "aspect-[16/10]"
      : photo.aspectMode === "square"
      ? "aspect-square"
      : "aspect-[4/5]";

  const paddingClass = compact
    ? "p-2 pb-8"
    : photo.borderThickness === "thin"
    ? "p-2 pb-9 sm:p-2.5 sm:pb-10"
    : photo.borderThickness === "wide"
    ? "p-3.5 pb-12 sm:p-4 sm:pb-14"
    : "p-2.5 pb-10 sm:p-3 sm:pb-12";

  const shadowClass =
    photo.shadowIntensity === "soft"
      ? "shadow-[0_8px_18px_rgba(0,0,0,0.42)]"
      : photo.shadowIntensity === "deep"
      ? "shadow-[0_18px_40px_rgba(0,0,0,0.72)]"
      : "shadow-[0_12px_28px_rgba(0,0,0,0.56)]";

  const handleFlip = (e: React.MouseEvent) => {
    e.stopPropagation();
    triggerGentleHaptic(8);
    setIsFlipped((prev) => !prev);
  };

  const handleSave = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (saving) return;
    triggerGentleHaptic(10);
    setSaving(true);
    await exportPolaroidCardPng(photo);
    setSaving(false);
  };

  const renderTape = () => {
    if (tape === "none") return null;
    if (tape === "clip") {
      return (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-3 right-5 z-20 w-4 h-8 rounded-full border-2 border-[#b9c2cc] shadow-sm rotate-6"
          style={{
            background: "linear-gradient(180deg, rgba(255,255,255,0.45), rgba(140,150,162,0.2))",
          }}
        />
      );
    }
    const tapeBg =
      tape === "gold"
        ? "bg-[#c9a45c]/75 border-x border-[#9f7d3a]/40"
        : tape === "blush"
        ? "bg-[#e8a7b5]/75 border-x border-[#b86d7f]/40"
        : "bg-[#d6c297]/85 border-x border-[#b49c6e]/40";
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 w-14 h-4 rotate-2 shadow-xs ${tapeBg}`}
      />
    );
  };

  return (
    <motion.div
      layout={effectiveMotionEnabled ? "position" : false}
      initial={
        effectiveMotionEnabled
          ? { opacity: 0, y: 16, rotate: rot }
          : { opacity: 1, rotate: rot }
      }
      animate={{ opacity: 1, y: 0, rotate: rot }}
      transition={{
        delay: effectiveMotionEnabled ? Math.min(index * (isGentle ? 0.03 : 0.05), 0.35) : 0,
        duration: 0.45,
        ease: MOTION_EASE.silk,
        layout: MOTION_SPRING.paper,
      }}
      whileHover={
        effectiveMotionEnabled
          ? {
              y: isGentle ? -3 : -6,
              rotate: rot * 0.25,
              scale: isGentle ? 1.015 : 1.028,
              zIndex: 25,
              transition: MOTION_SPRING.tactile,
            }
          : undefined
      }
      style={{ perspective: "1100px" }}
      className={`relative select-none ${className}`}
    >
      {renderTape()}

      {/* Optional small crimson ribbon accent */}
      {photo.hasRibbon && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-1.5 -right-1.5 z-20 w-6 h-6 rounded-full bg-[#8b1a2b] border border-[#c9a45c]/80 shadow-md flex items-center justify-center text-[10px] text-[#f6efe2]"
        >
          ✦
        </div>
      )}

      {/* 3D Flippable Polaroid Paper */}
      <motion.div
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{
          duration: effectiveMotionEnabled ? 0.62 : 0.08,
          ease: MOTION_EASE.unfold,
        }}
        className="relative w-full preserve-3d"
      >
        {/* FRONT SIDE */}
        <div
          style={{ backgroundColor: photo.paperColor || "#f6efe2" }}
          className={`polaroid-paper relative w-full border border-[#cbb692] rounded-[2px] ${paddingClass} ${shadowClass} backface-hidden`}
        >
          <button
            type="button"
            onClick={() => onOpen?.(photo)}
            aria-label={`Open photograph: ${photo.caption || photo.label}`}
            className="block w-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b1a2b]"
          >
            <div className="relative overflow-hidden border border-[#3b1219]/12 bg-[#1c070b]">
              <ScrapbookPhoto photo={photo} aspectClass={aspectClass} />
            </div>

            {/* Handwritten caption on the thick Polaroid bottom margin */}
            <div className="mt-2.5 px-1 text-center relative">
              <p
                className={`font-handwriting leading-tight text-[#3b1219] ${
                  compact ? "text-base" : "text-lg sm:text-xl"
                }`}
              >
                {photo.caption || photo.label}
              </p>
              {photo.hasHeartDoodle && (
                <span
                  aria-hidden="true"
                  className="inline-block ml-1 text-[#8b1a2b] text-sm align-middle rotate-12"
                >
                  ♡
                </span>
              )}
            </div>
          </button>

          {/* Subtle bottom-corner controls */}
          {(showFlipButton || showSaveButton) && (
            <div className="absolute bottom-1.5 left-2 right-2 flex items-center justify-between gap-1">
              {showFlipButton ? (
                <button
                  type="button"
                  onClick={handleFlip}
                  aria-label={`Turn over ${photo.label}`}
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-typewriter text-[#5c0f1e]/80 hover:text-[#8b1a2b] transition-colors cursor-pointer rounded-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#8b1a2b]"
                >
                  <RefreshCw className="w-2.5 h-2.5" />
                  <span>Turn Me Over</span>
                </button>
              ) : (
                <span />
              )}

              {showSaveButton && (
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  aria-label={`Save ${photo.label} Polaroid`}
                  title="Save This Memory"
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-typewriter text-[#5c0f1e]/80 hover:text-[#8b1a2b] transition-colors cursor-pointer rounded-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#8b1a2b]"
                >
                  <Download className="w-2.5 h-2.5" />
                  <span className="hidden sm:inline">{saving ? "Saving..." : "Save"}</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* REVERSE SIDE (Vintage Handwritten Back Note) */}
        <div
          style={{
            backgroundColor: photo.paperColor || "#efe2c8",
            transform: "rotateY(180deg)",
          }}
          className={`polaroid-paper absolute inset-0 border border-[#b89f76] rounded-[2px] p-4 flex flex-col justify-between text-center ${shadowClass} backface-hidden`}
        >
          <div className="border border-[#8b1a2b]/25 flex-1 p-3 flex flex-col items-center justify-center overflow-y-auto">
            <span className="font-typewriter text-[10px] uppercase tracking-[0.2em] text-[#8b1a2b]/80 mb-2">
              {photo.locationOrTitle || photo.label}
            </span>
            <p
              className={`leading-relaxed text-[#3b1219] whitespace-pre-line ${
                isHindiReverse
                  ? "font-devanagari text-xs sm:text-sm"
                  : "font-handwriting text-lg sm:text-xl"
              }`}
            >
              “{reverseText}”
            </p>
          </div>

          <div className="pt-2 flex items-center justify-between">
            <button
              type="button"
              onClick={handleFlip}
              className="inline-flex items-center gap-1 text-[11px] font-typewriter text-[#8b1a2b] hover:text-[#5c0f1e] cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Front</span>
            </button>
            <span className="font-script text-base text-[#8b1a2b]">Prachi ♥</span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
