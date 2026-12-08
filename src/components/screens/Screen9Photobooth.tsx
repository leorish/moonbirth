import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  AlertCircle,
  Camera,
  Check,
  Download,
  Maximize2,
  SlidersHorizontal,
} from "lucide-react";
import { PhotoItem } from "../../config/birthdayConfig";
import { useBirthdayConfig } from "../../context/ConfigContext";
import { useFlowerCompanion } from "../../context/FlowerCompanionProvider";
import {
  BoothFilmFilter,
  BoothPaperTheme,
  exportPhotoBoothStripPng,
  getFilmFilterCss,
} from "../../utils/canvasExports";
import { audioEngine, triggerGentleHaptic } from "../../utils/audioEngine";
import { MOTION_EASE, MOTION_SPRING } from "../../utils/motionSystem";
import { AccessibleModal } from "../AccessibleModal";
import { PolaroidBoothStudio } from "../PolaroidBoothStudio";
import { BackgroundLayer, PaperButton, ScrapbookPhoto } from "../ScrapbookPrimitives";
import { PinkPeonySvg, VinylRecordSvg, VintageCameraSvg } from "../SvgIllustrations";

interface Screen9Props {
  onBack: () => void;
  onNext: () => void;
}

export const Screen9Photobooth: React.FC<Screen9Props> = ({ onBack, onNext }) => {
  const { config, effectiveMotionEnabled, animationIntensity } = useBirthdayConfig();
  const { triggerFlowerReaction } = useFlowerCompanion();
  const [shutterFlash, setShutterFlash] = useState(false);
  const [fullscreenOpen, setFullscreenOpen] = useState(false);
  const [studioOpen, setStudioOpen] = useState(false);
  const [studioTab, setStudioTab] = useState<"camera" | "customize">("camera");
  const [studioSlotIdx, setStudioSlotIdx] = useState(0);

  // Live customizable photo-booth strip state
  const [stripFrames, setStripFrames] = useState<PhotoItem[]>(() =>
    config.photoBoothStrip.slice(0, 4)
  );
  const [filmFilter, setFilmFilter] = useState<BoothFilmFilter>("none");
  const [paperTheme, setPaperTheme] = useState<BoothPaperTheme>("cream");
  const [footerText, setFooterText] = useState(`${config.girlName} ♥ Sweet XVI`);

  const [exporting, setExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const isGentle = animationIntensity === "gentle";

  useEffect(() => {
    setStripFrames(config.photoBoothStrip.slice(0, 4));
  }, [config.photoBoothStrip]);

  useEffect(() => {
    audioEngine.playCameraShutterSound();
    triggerFlowerReaction("PHOTO_BOOTH_OPENED");
    if (!effectiveMotionEnabled) return;
    setShutterFlash(true);
    const t = window.setTimeout(() => setShutterFlash(false), 260);
    return () => window.clearTimeout(t);
  }, [effectiveMotionEnabled, triggerFlowerReaction]);

  const handleUpdateSlot = (slotIdx: number, nextPhoto: PhotoItem) => {
    setStripFrames((prev) => {
      const copy = [...prev];
      copy[slotIdx] = nextPhoto;
      return copy;
    });
  };

  const openStudio = (tab: "camera" | "customize", slotIdx = 0) => {
    triggerGentleHaptic(10);
    setStudioTab(tab);
    setStudioSlotIdx(slotIdx);
    setStudioOpen(true);
  };

  const handleSaveMemory = async () => {
    setExporting(true);
    setExportStatus(null);
    triggerGentleHaptic(12);
    const res = await exportPhotoBoothStripPng(config, {
      frames: stripFrames,
      filmFilter,
      paperTheme,
      footerText,
    });
    setExporting(false);
    if (res.ok) {
      setExportStatus({ ok: true, msg: "Saved to your device! ♥" });
    } else {
      setExportStatus({
        ok: false,
        msg: res.error || "Export unavailable in this browser — try taking a screenshot!",
      });
    }
  };

  const stripSurfaceClass =
    paperTheme === "blush"
      ? "bg-[#f6e5e9] border-[#d6a9b6] text-[#5c0f1e]"
      : paperTheme === "midnight"
      ? "bg-[#1c070c] border-[#c9a45c] text-[#f3e6e0]"
      : "bg-[#f4ead7] border-[#cbb692] text-[#5c0f1e]";

  const filterCss = getFilmFilterCss(filmFilter);

  return (
    <BackgroundLayer theme="damask" withSkirting>
      {/* Gentle camera shutter flash overlay */}
      <AnimatePresence>
        {shutterFlash && (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: isGentle ? 0.16 : 0.28 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.32, ease: MOTION_EASE.silk }}
            className="pointer-events-none fixed inset-0 z-40 bg-[#fff8ef]"
          />
        )}
      </AnimatePresence>

      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center z-10 pb-8">
        {/* Left: Pinned Handwritten Note */}
        <motion.div
          initial={effectiveMotionEnabled ? { opacity: 0, x: -16, rotate: -3 } : { opacity: 1, rotate: -2 }}
          animate={{ opacity: 1, x: 0, rotate: -2 }}
          transition={{ duration: 0.52, ease: MOTION_EASE.silk }}
          className="lg:col-span-4 flex justify-center"
        >
          <div className="paper-surface relative w-full max-w-xs p-6 sm:p-7 shadow-[0_20px_42px_rgba(0,0,0,0.65)] border border-[#b89f76]">
            <div
              aria-hidden="true"
              className="absolute -top-3 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-gradient-to-br from-[#e6c57a] to-[#8a6522] border border-[#3b1219] shadow-md"
            />
            <p className="font-handwriting text-2xl sm:text-3xl leading-snug text-[#4d0d18] whitespace-pre-line">
              {config.pinnedNote}
            </p>
            <p className="font-handwriting text-xl text-[#8b1a2b] text-right mt-4">
              — {config.yourName}
            </p>
          </div>
        </motion.div>

        {/* Center: Interactive Vintage Camera, Rotating Vinyl & Aesthetic Controls */}
        <motion.div
          initial={effectiveMotionEnabled ? { opacity: 0, scale: 0.94 } : { opacity: 1 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.52, delay: effectiveMotionEnabled ? 0.08 : 0, ease: MOTION_EASE.silk }}
          className="lg:col-span-4 flex flex-col items-center justify-center gap-4"
        >
          <div className="relative flex items-center justify-center">
            <div className="animate-spin-slow drop-shadow-[0_16px_30px_rgba(0,0,0,0.75)]">
              <VinylRecordSvg className="w-40 h-40 sm:w-48 sm:h-48" />
            </div>
            <div className="absolute -bottom-4 -left-8 animate-sway pointer-events-none">
              <PinkPeonySvg className="w-20 h-20 sm:w-24 sm:h-24" />
            </div>
            {/* Interactive Vintage Camera — tap to click a Polaroid */}
            <motion.button
              type="button"
              onClick={() => openStudio("camera")}
              whileHover={effectiveMotionEnabled ? { scale: 1.09, rotate: 2 } : undefined}
              whileTap={{ scale: 0.94 }}
              transition={MOTION_SPRING.tactile}
              aria-label="Open Polaroid camera to click a picture"
              title="Tap to click a Polaroid!"
              className="absolute -top-4 -right-8 rotate-6 cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a45c] rounded-md"
            >
              <VintageCameraSvg className="w-20 h-20 sm:w-24 sm:h-24 drop-shadow-[0_10px_20px_rgba(0,0,0,0.75)]" />
              <span className="pointer-events-none absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-0.5 rounded-full bg-[#5c0f1e] border border-[#c9a45c]/80 font-typewriter text-[9px] uppercase tracking-wider text-[#f3e6e0] opacity-90 group-hover:opacity-100 shadow-md">
                Click ♥
              </span>
            </motion.button>
          </div>

          <p className="font-serif-italic text-sm sm:text-base text-[#e8dcc4]/90 text-center mt-4">
            Spinning our favorite moments on vinyl
          </p>

          {/* Aesthetic Action Suite: Take Polaroid, Customize Your Pic, Save to Device, Full Strip */}
          <div className="w-full max-w-[290px] flex flex-col items-center gap-2.5 mt-1">
            {/* Primary Row: Click Polaroid + Customize Your Pic */}
            <div className="w-full grid grid-cols-2 gap-2">
              <motion.button
                type="button"
                onClick={() => openStudio("camera")}
                whileHover={effectiveMotionEnabled ? { y: -1, scale: 1.02 } : undefined}
                whileTap={{ scale: 0.97 }}
                transition={MOTION_SPRING.tactile}
                className="min-h-[44px] px-3 py-2 rounded-xs bg-[#8b1a2b] hover:bg-[#a11f34] border border-[#c9a45c]/85 text-[#f3e6e0] font-typewriter text-[11px] flex items-center justify-center gap-1.5 shadow-[0_8px_20px_rgba(0,0,0,0.45)] cursor-pointer transition-colors"
              >
                <Camera className="w-3.5 h-3.5 text-[#e8a7b5] shrink-0" />
                <span>Take Polaroid</span>
              </motion.button>

              <motion.button
                type="button"
                onClick={() => openStudio("customize", 0)}
                whileHover={effectiveMotionEnabled ? { y: -1, scale: 1.02 } : undefined}
                whileTap={{ scale: 0.97 }}
                transition={MOTION_SPRING.tactile}
                className="min-h-[44px] px-3 py-2 rounded-xs bg-[#2c0911]/95 hover:bg-[#440d1a] border border-[#c9a45c]/75 text-[#e8dcc4] font-typewriter text-[11px] flex items-center justify-center gap-1.5 shadow-[0_8px_20px_rgba(0,0,0,0.45)] cursor-pointer transition-colors"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#c9a45c] shrink-0" />
                <span>Customize Pic</span>
              </motion.button>
            </div>

            {/* Secondary Row: Save to Device + Full Strip */}
            <div className="flex flex-wrap items-center justify-center gap-2 w-full">
              <PaperButton
                onClick={handleSaveMemory}
                disabled={exporting}
                variant="gold"
                className="text-xs px-4 flex-1 justify-center"
              >
                <Download className="w-4 h-4" />
                <span>{exporting ? "Saving..." : "Save to Device"}</span>
              </PaperButton>

              <button
                type="button"
                onClick={() => setFullscreenOpen(true)}
                aria-label="View photo booth strip full-screen"
                className="min-h-[44px] px-3.5 py-2 rounded-sm bg-[#24080e]/85 border border-[#c9a45c]/50 text-[#e8dcc4] hover:text-[#e8a7b5] font-typewriter text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Full Strip</span>
              </button>
            </div>
          </div>

          {exportStatus && (
            <p
              className={`font-typewriter text-xs flex items-center gap-1.5 px-3 py-1 rounded-sm ${
                exportStatus.ok
                  ? "bg-[#2b4532] text-[#f3e6e0]"
                  : "bg-[#8b1a2b] text-[#f3e6e0]"
              }`}
            >
              {exportStatus.ok ? (
                <Check className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>{exportStatus.msg}</span>
            </p>
          )}
        </motion.div>

        {/* Right: Customizable Vertical Photo-Booth Strip */}
        <div className="lg:col-span-4 flex flex-col items-center">
          <motion.div
            whileHover={effectiveMotionEnabled ? { rotate: 0, scale: 1.015 } : undefined}
            transition={MOTION_SPRING.tactile}
            className={`p-3.5 pb-5 shadow-[0_22px_50px_rgba(0,0,0,0.75)] border-2 rotate-1 w-full max-w-[240px] transition-colors duration-300 ${stripSurfaceClass}`}
          >
            <div className="text-center border-b border-current/20 pb-1.5 mb-3 flex items-center justify-between px-0.5">
              <span className="font-typewriter text-[10px] tracking-[0.18em] uppercase opacity-90">
                Photo Booth · 09 Dec
              </span>
              <button
                type="button"
                onClick={() => openStudio("customize", 0)}
                aria-label="Customize photo booth strip"
                className="font-typewriter text-[9px] uppercase tracking-wider underline opacity-75 hover:opacity-100 cursor-pointer"
              >
                Edit
              </button>
            </div>

            <div className="space-y-3">
              {stripFrames.slice(0, 4).map((photo, idx) => (
                <motion.button
                  key={`${photo.id}-${idx}`}
                  type="button"
                  onClick={() => openStudio("customize", idx)}
                  initial={effectiveMotionEnabled ? { opacity: 0, y: -14 } : { opacity: 1 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: effectiveMotionEnabled ? 0.14 + idx * (isGentle ? 0.06 : 0.09) : 0,
                    duration: 0.42,
                    ease: MOTION_EASE.silk,
                  }}
                  aria-label={`Customize frame ${idx + 1}: ${photo.caption || photo.label}`}
                  className="group relative block w-full border border-[#8b1a2b]/35 bg-[#1a080b] overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a45c]"
                >
                  <div style={{ filter: filterCss }}>
                    <ScrapbookPhoto photo={photo} aspectClass="aspect-[4/3]" />
                  </div>
                  <span className="pointer-events-none absolute inset-0 bg-[#120508]/0 group-hover:bg-[#120508]/35 transition-colors flex items-center justify-center">
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity px-2 py-0.5 rounded-xs bg-[#5c0f1e]/90 border border-[#c9a45c]/70 font-typewriter text-[10px] text-[#f3e6e0]">
                      Change Frame {idx + 1}
                    </span>
                  </span>
                </motion.button>
              ))}
            </div>

            <p className="font-handwriting text-lg text-center mt-2.5">
              {footerText}
            </p>
          </motion.div>
        </div>
      </div>

      {/* Navigation */}
      <div className="mt-4 flex items-center justify-center gap-4 z-10 pb-6">
        <PaperButton onClick={onBack} variant="cream" className="px-5 text-sm">
          <span aria-hidden="true">←</span>
          <span>Back</span>
        </PaperButton>
        <PaperButton onClick={onNext} variant="crimson">
          <span>Next</span>
          <span aria-hidden="true">➜</span>
        </PaperButton>
      </div>

      {/* Aesthetic Live Polaroid Camera & Strip Customizer Modal */}
      <PolaroidBoothStudio
        isOpen={studioOpen}
        initialTab={studioTab}
        initialSlotIdx={studioSlotIdx}
        onClose={() => setStudioOpen(false)}
        stripFrames={stripFrames}
        onUpdateSlot={handleUpdateSlot}
        filmFilter={filmFilter}
        onChangeFilmFilter={setFilmFilter}
        paperTheme={paperTheme}
        onChangePaperTheme={setPaperTheme}
        footerText={footerText}
        onChangeFooterText={setFooterText}
        onSaveStrip={handleSaveMemory}
        savingStrip={exporting}
      />

      {/* Fullscreen Photo Strip Modal */}
      <AccessibleModal
        isOpen={fullscreenOpen}
        onClose={() => setFullscreenOpen(false)}
        ariaLabel="Full-screen photo booth strip"
        maxWidthClass="max-w-sm"
        panelClassName={`p-5 border-2 border-[#c9a45c] ${
          paperTheme === "midnight"
            ? "bg-[#1c070c] text-[#f3e6e0]"
            : paperTheme === "blush"
            ? "bg-[#f6e5e9] text-[#5c0f1e]"
            : "bg-[#f4ead7] text-[#5c0f1e]"
        }`}
      >
        <div className="text-center">
          <p className="font-typewriter text-xs tracking-widest uppercase mb-3">
            {config.girlName}&apos;s Sweet 16 · Photo Booth
          </p>
          <div className="space-y-3">
            {stripFrames.slice(0, 4).map((photo, idx) => (
              <div key={`${photo.id}-${idx}`} className="bg-[#1a080b] p-1 border border-[#8b1a2b]/40">
                <div style={{ filter: filterCss }}>
                  <ScrapbookPhoto photo={photo} aspectClass="aspect-[4/3]" />
                </div>
                <p className="font-handwriting text-base text-[#e8dcc4] py-1">
                  {photo.caption}
                </p>
              </div>
            ))}
          </div>
          <p className="font-handwriting text-xl mt-3">{footerText}</p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <PaperButton onClick={handleSaveMemory} variant="crimson" className="text-xs">
              <Download className="w-4 h-4" />
              <span>Save to Device</span>
            </PaperButton>
            <button
              type="button"
              onClick={() => {
                setFullscreenOpen(false);
                openStudio("customize", 0);
              }}
              className="min-h-[42px] px-3.5 py-1.5 rounded-sm border border-[#c9a45c]/70 font-typewriter text-xs cursor-pointer"
            >
              Customize
            </button>
          </div>
        </div>
      </AccessibleModal>
    </BackgroundLayer>
  );
};
