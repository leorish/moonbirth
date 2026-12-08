import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Camera,
  Check,
  Download,
  FlipHorizontal2,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Upload,
} from "lucide-react";
import { PhotoItem } from "../config/birthdayConfig";
import { resolvePhotoSrc } from "../config/loveNotesData";
import { useBirthdayConfig } from "../context/ConfigContext";
import { audioEngine, triggerGentleHaptic } from "../utils/audioEngine";
import {
  BoothFilmFilter,
  BoothPaperTheme,
  exportPolaroidCardPng,
  getFilmFilterCss,
} from "../utils/canvasExports";
import { MOTION_EASE, MOTION_SPRING } from "../utils/motionSystem";
import { AccessibleModal } from "./AccessibleModal";
import { PaperButton } from "./ScrapbookPrimitives";

export interface PolaroidBoothStudioProps {
  isOpen: boolean;
  initialTab: "camera" | "customize";
  initialSlotIdx?: number;
  onClose: () => void;
  stripFrames: PhotoItem[];
  onUpdateSlot: (slotIdx: number, nextPhoto: PhotoItem) => void;
  filmFilter: BoothFilmFilter;
  onChangeFilmFilter: (next: BoothFilmFilter) => void;
  paperTheme: BoothPaperTheme;
  onChangePaperTheme: (next: BoothPaperTheme) => void;
  footerText: string;
  onChangeFooterText: (next: string) => void;
  onSaveStrip: () => void;
  savingStrip: boolean;
}

const FILM_PRESETS: Array<{ id: BoothFilmFilter; label: string }> = [
  { id: "none", label: "Original" },
  { id: "vintage", label: "Warm Vintage" },
  { id: "rose", label: "Soft Rose" },
  { id: "bw", label: "Classic B&W" },
];

const PAPER_TONES: Array<{ id: BoothPaperTheme; label: string; hex: string; swatch: string }> = [
  { id: "cream", label: "Aged Cream", hex: "#f6efe2", swatch: "#f4ead7" },
  { id: "blush", label: "Blush Ivory", hex: "#f6e5e9", swatch: "#f5dce3" },
  { id: "midnight", label: "Midnight Film", hex: "#1c070c", swatch: "#2a0a12" },
];

export const PolaroidBoothStudio: React.FC<PolaroidBoothStudioProps> = ({
  isOpen,
  initialTab,
  initialSlotIdx = 0,
  onClose,
  stripFrames,
  onUpdateSlot,
  filmFilter,
  onChangeFilmFilter,
  paperTheme,
  onChangePaperTheme,
  footerText,
  onChangeFooterText,
  onSaveStrip,
  savingStrip,
}) => {
  const { config, effectiveMotionEnabled } = useBirthdayConfig();
  const [tab, setTab] = useState<"camera" | "customize">(initialTab);
  const [selectedSlot, setSelectedSlot] = useState<number>(initialSlotIdx);

  // Live Camera Booth State
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const countdownTimerRef = useRef<number | null>(null);
  const [cameraState, setCameraState] = useState<"idle" | "live" | "unavailable">("idle");
  const [mirrorCamera, setMirrorCamera] = useState(true);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [flashActive, setFlashActive] = useState(false);

  // Captured Polaroid State
  const [capturedDataUrl, setCapturedDataUrl] = useState<string | null>(null);
  const [polaroidCaption, setPolaroidCaption] = useState("Sweet Sixteen Memory ♥");
  const [polaroidPaper, setPolaroidPaper] = useState<string>("#f6efe2");
  const [developing, setDeveloping] = useState(false);
  const [savingPolaroid, setSavingPolaroid] = useState(false);
  const [polaroidToast, setPolaroidToast] = useState<string | null>(null);

  const stopCameraStream = useCallback(() => {
    if (countdownTimerRef.current !== null) {
      window.clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    setCountdown(null);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const startCameraStream = useCallback(async () => {
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setCameraState("unavailable");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 960 }, height: { ideal: 960 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      setCameraState("live");
    } catch {
      setCameraState("unavailable");
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
      setSelectedSlot(initialSlotIdx);
      setPolaroidToast(null);
    } else {
      stopCameraStream();
      setCameraState("idle");
    }
  }, [isOpen, initialTab, initialSlotIdx, stopCameraStream]);

  useEffect(() => {
    if (isOpen && tab === "camera" && !capturedDataUrl) {
      startCameraStream();
    } else {
      stopCameraStream();
    }
    return () => {
      stopCameraStream();
    };
  }, [isOpen, tab, capturedDataUrl, startCameraStream, stopCameraStream]);

  const snapFrameNow = useCallback(() => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0) return;

    audioEngine.playCameraShutterSound();
    triggerGentleHaptic(18);
    setFlashActive(true);
    window.setTimeout(() => setFlashActive(false), 260);

    const size = Math.min(video.videoWidth, video.videoHeight);
    const sx = (video.videoWidth - size) / 2;
    const sy = (video.videoHeight - size) / 2;

    const canvas = document.createElement("canvas");
    canvas.width = 800;
    canvas.height = 800;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.save();
    const filterCss = getFilmFilterCss(filmFilter);
    if (filterCss !== "none" && typeof ctx.filter === "string") {
      ctx.filter = filterCss;
    }
    if (mirrorCamera) {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, sx, sy, size, size, 0, 0, canvas.width, canvas.height);
    ctx.restore();

    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    stopCameraStream();
    setCapturedDataUrl(dataUrl);
    setDeveloping(true);
    window.setTimeout(() => setDeveloping(false), 900);
  }, [filmFilter, mirrorCamera, stopCameraStream]);

  const handleShutterWithCountdown = (withTimer: boolean) => {
    if (countdown !== null) return;
    if (!withTimer) {
      snapFrameNow();
      return;
    }
    triggerGentleHaptic(8);
    setCountdown(3);
    let remaining = 3;
    countdownTimerRef.current = window.setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        if (countdownTimerRef.current !== null) {
          window.clearInterval(countdownTimerRef.current);
          countdownTimerRef.current = null;
        }
        setCountdown(null);
        snapFrameNow();
      } else {
        setCountdown(remaining);
      }
    }, 850);
  };

  const handleUploadPolaroidFile = (
    e: React.ChangeEvent<HTMLInputElement>,
    target: "polaroid" | "slot"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      if (target === "polaroid") {
        stopCameraStream();
        setCapturedDataUrl(reader.result);
        setDeveloping(true);
        window.setTimeout(() => setDeveloping(false), 750);
      } else {
        const cur = stripFrames[selectedSlot];
        onUpdateSlot(selectedSlot, {
          ...cur,
          src: reader.result,
          label: file.name.replace(/\.[^.]+$/, "").slice(0, 28) || cur.label,
        });
        setPolaroidToast(`Updated Frame ${selectedSlot + 1}!`);
        window.setTimeout(() => setPolaroidToast(null), 2000);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleSaveSinglePolaroid = async () => {
    if (!capturedDataUrl || savingPolaroid) return;
    triggerGentleHaptic(12);
    setSavingPolaroid(true);
    const tempPhoto: PhotoItem = {
      id: `polaroid-${Date.now()}`,
      label: "Sweet Sixteen Polaroid",
      src: capturedDataUrl,
      caption: polaroidCaption || "Sweet Sixteen Memory ♥",
      backNote: "Captured inside Prachi's Vintage Photo Booth",
      aspectMode: "square",
      objectFit: "cover",
      paperColor: polaroidPaper,
    };
    const res = await exportPolaroidCardPng(tempPhoto);
    setSavingPolaroid(false);
    setPolaroidToast(res.ok ? "Polaroid saved to your device! ♥" : res.error || "Could not save.");
    window.setTimeout(() => setPolaroidToast(null), 2600);
  };

  const handlePlaceCapturedIntoStrip = (slotIdx: number) => {
    if (!capturedDataUrl) return;
    triggerGentleHaptic(12);
    const cur = stripFrames[slotIdx];
    onUpdateSlot(slotIdx, {
      ...cur,
      src: capturedDataUrl,
      caption: polaroidCaption || cur.caption,
      label: `Snap ${slotIdx + 1}`,
    });
    setPolaroidToast(`Added to Photo Booth Frame ${slotIdx + 1}! ♥`);
    window.setTimeout(() => setPolaroidToast(null), 2200);
  };

  const activeSlotPhoto = stripFrames[selectedSlot] || stripFrames[0];
  const isDarkPolaroid = polaroidPaper === "#1c070c";

  return (
    <AccessibleModal
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel="Vintage Polaroid Camera and Photo Booth Customizer"
      maxWidthClass="max-w-3xl"
      panelClassName="bg-[#e8dcc4] border-2 border-[#c9a45c] p-5 sm:p-7 shadow-[0_28px_72px_rgba(18,5,8,0.88)]"
    >
      <div className="text-[#3b1219]">
        {/* Header & Aesthetic Studio Tabs */}
        <div className="pr-8 mb-4">
          <p className="font-typewriter text-[10px] uppercase tracking-[0.26em] text-[#8b1a2b]">
            Vintage Instant Studio
          </p>
          <h3 className="font-script text-3xl sm:text-4xl text-[#5c0f1e] leading-tight">
            Polaroid Camera &amp; Strip Customizer
          </h3>
        </div>

        <div className="flex flex-wrap gap-2 mb-5 border-b border-[#8b1a2b]/25 pb-3">
          <button
            type="button"
            onClick={() => setTab("camera")}
            className={`min-h-[40px] px-4 py-1.5 rounded-xs font-typewriter text-xs flex items-center gap-1.5 cursor-pointer transition-colors ${
              tab === "camera"
                ? "bg-[#5c0f1e] text-[#f3e6e0] border border-[#c9a45c]"
                : "bg-[#dfd0b2] text-[#3b1219] hover:bg-[#d3bf99]"
            }`}
          >
            <Camera className="w-3.5 h-3.5 text-[#e8a7b5]" />
            <span>Take a Polaroid</span>
          </button>

          <button
            type="button"
            onClick={() => setTab("customize")}
            className={`min-h-[40px] px-4 py-1.5 rounded-xs font-typewriter text-xs flex items-center gap-1.5 cursor-pointer transition-colors ${
              tab === "customize"
                ? "bg-[#5c0f1e] text-[#f3e6e0] border border-[#c9a45c]"
                : "bg-[#dfd0b2] text-[#3b1219] hover:bg-[#d3bf99]"
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#c9a45c]" />
            <span>Customize Your Pics</span>
          </button>
        </div>

        {/* Toast Feedback */}
        <AnimatePresence>
          {polaroidToast && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-4 px-3.5 py-2 rounded-xs bg-[#5c0f1e] text-[#f3e6e0] border border-[#c9a45c]/70 font-typewriter text-xs flex items-center gap-2"
            >
              <Check className="w-3.5 h-3.5 text-[#e8a7b5] shrink-0" />
              <span>{polaroidToast}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ============================================================
            TAB 1: LIVE AESTHETIC POLAROID CAMERA
           ============================================================ */}
        {tab === "camera" ? (
          <div className="space-y-4">
            {!capturedDataUrl ? (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                {/* Vintage Viewfinder */}
                <div className="md:col-span-7">
                  <div className="relative aspect-square w-full max-w-sm mx-auto bg-[#160509] border-2 border-[#c9a45c] p-2 shadow-[0_18px_40px_rgba(18,5,8,0.55)] overflow-hidden">
                    {/* Brass corner viewfinder ticks */}
                    <div className="pointer-events-none absolute top-4 left-4 w-4 h-4 border-t-2 border-l-2 border-[#c9a45c]/80 z-20" />
                    <div className="pointer-events-none absolute top-4 right-4 w-4 h-4 border-t-2 border-r-2 border-[#c9a45c]/80 z-20" />
                    <div className="pointer-events-none absolute bottom-4 left-4 w-4 h-4 border-b-2 border-l-2 border-[#c9a45c]/80 z-20" />
                    <div className="pointer-events-none absolute bottom-4 right-4 w-4 h-4 border-b-2 border-r-2 border-[#c9a45c]/80 z-20" />

                    {cameraState === "unavailable" ? (
                      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-[#e8dcc4] space-y-3">
                        <Camera className="w-10 h-10 text-[#c9a45c]/80" />
                        <p className="font-serif-italic text-base">
                          Camera access isn&apos;t active right now
                        </p>
                        <p className="font-typewriter text-[11px] text-[#e8dcc4]/75">
                          Allow camera permission in your browser, or pick a favourite photo from your device to turn into a Polaroid!
                        </p>
                        <label className="min-h-[42px] px-4 py-2 rounded-xs bg-[#8b1a2b] hover:bg-[#a11f34] border border-[#c9a45c] text-[#f3e6e0] font-typewriter text-xs flex items-center gap-1.5 cursor-pointer">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Choose / Snap Photo</span>
                          <input
                            type="file"
                            accept="image/*"
                            capture="user"
                            onChange={(e) => handleUploadPolaroidFile(e, "polaroid")}
                            className="sr-only"
                          />
                        </label>
                      </div>
                    ) : (
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        style={{
                          filter: getFilmFilterCss(filmFilter),
                          transform: mirrorCamera ? "scaleX(-1)" : "none",
                        }}
                        className="w-full h-full object-cover"
                      />
                    )}

                    {/* 3-2-1 Countdown Overlay */}
                    <AnimatePresence>
                      {countdown !== null && (
                        <motion.div
                          key={countdown}
                          initial={{ opacity: 0, scale: 0.6 }}
                          animate={{ opacity: 1, scale: 1.15 }}
                          exit={{ opacity: 0, scale: 1.5 }}
                          className="absolute inset-0 z-30 flex items-center justify-center bg-[#120508]/45"
                        >
                          <span className="font-script text-7xl text-[#f3e6e0] drop-shadow-[0_4px_16px_rgba(0,0,0,0.85)]">
                            {countdown}
                          </span>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Shutter Flash */}
                    {flashActive && (
                      <div className="pointer-events-none absolute inset-0 z-40 bg-[#fff9ee]" />
                    )}
                  </div>
                </div>

                {/* Camera Controls */}
                <div className="md:col-span-5 space-y-4 text-center md:text-left">
                  <div>
                    <p className="font-typewriter text-[11px] uppercase tracking-widest text-[#8b1a2b] mb-2">
                      Aesthetic Film Look
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {FILM_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => onChangeFilmFilter(preset.id)}
                          className={`min-h-[36px] px-2.5 py-1 rounded-xs font-typewriter text-[11px] border cursor-pointer transition-colors ${
                            filmFilter === preset.id
                              ? "bg-[#5c0f1e] text-[#f3e6e0] border-[#c9a45c]"
                              : "bg-[#f6eee0] text-[#3b1219] border-[#b89f76] hover:bg-[#eadcc2]"
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {cameraState === "live" && (
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
                        <motion.button
                          type="button"
                          whileHover={effectiveMotionEnabled ? { scale: 1.03 } : undefined}
                          whileTap={{ scale: 0.96 }}
                          transition={MOTION_SPRING.tactile}
                          onClick={() => handleShutterWithCountdown(false)}
                          className="min-h-[46px] px-5 py-2 rounded-xs bg-[#8b1a2b] hover:bg-[#a11f34] border border-[#c9a45c] text-[#f3e6e0] font-typewriter text-xs flex items-center gap-2 shadow-lg cursor-pointer"
                        >
                          <Camera className="w-4 h-4 text-[#e8a7b5]" />
                          <span>Click Polaroid</span>
                        </motion.button>

                        <button
                          type="button"
                          onClick={() => handleShutterWithCountdown(true)}
                          disabled={countdown !== null}
                          className="min-h-[46px] px-3.5 py-2 rounded-xs bg-[#f6eee0] hover:bg-[#fffaf0] border border-[#b89f76] text-[#5c0f1e] font-typewriter text-xs cursor-pointer"
                        >
                          3s Timer
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => setMirrorCamera((m) => !m)}
                        className="inline-flex items-center gap-1.5 font-typewriter text-[11px] text-[#5c0f1e] hover:text-[#8b1a2b] cursor-pointer"
                      >
                        <FlipHorizontal2 className="w-3.5 h-3.5" />
                        <span>Mirror: {mirrorCamera ? "On" : "Off"}</span>
                      </button>
                    </div>
                  )}

                  <div className="pt-2 border-t border-[#8b1a2b]/20">
                    <label className="inline-flex items-center gap-1.5 font-typewriter text-xs text-[#8b1a2b] hover:text-[#5c0f1e] underline underline-offset-4 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Or upload a photo from device</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleUploadPolaroidFile(e, "polaroid")}
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>
              </div>
            ) : (
              /* Developing Physical Polaroid Preview + Save to Device */
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-6 flex justify-center">
                  <motion.div
                    initial={effectiveMotionEnabled ? { opacity: 0, y: 20, rotate: -3 } : { opacity: 1 }}
                    animate={{ opacity: 1, y: 0, rotate: -1.5 }}
                    transition={{ duration: 0.55, ease: MOTION_EASE.silk }}
                    style={{ backgroundColor: polaroidPaper }}
                    className={`polaroid-paper relative w-full max-w-[270px] p-3 pb-10 border shadow-[0_20px_48px_rgba(18,5,8,0.55)] ${
                      isDarkPolaroid ? "border-[#c9a45c]" : "border-[#cbb692]"
                    }`}
                  >
                    <div
                      aria-hidden="true"
                      className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-14 h-4 bg-[#d6c297]/85 rotate-2 shadow-xs"
                    />
                    <div className="relative aspect-square overflow-hidden bg-[#120508] border border-[#3b1219]/15">
                      <img
                        src={capturedDataUrl}
                        alt={polaroidCaption}
                        className={`w-full h-full object-cover transition-all duration-700 ${
                          developing ? "brightness-50 sepia contrast-75 blur-[1px]" : "brightness-100"
                        }`}
                      />
                    </div>
                    <p
                      className={`font-handwriting text-xl text-center mt-3 leading-snug ${
                        isDarkPolaroid ? "text-[#f3e6e0]" : "text-[#3b1219]"
                      }`}
                    >
                      {polaroidCaption || "Sweet Sixteen Memory ♥"}
                    </p>
                  </motion.div>
                </div>

                <div className="md:col-span-6 space-y-4">
                  <label className="block">
                    <span className="font-typewriter text-[11px] uppercase tracking-wider text-[#5c0f1e]">
                      Handwritten Polaroid Caption
                    </span>
                    <input
                      type="text"
                      value={polaroidCaption}
                      maxLength={60}
                      onChange={(e) => setPolaroidCaption(e.target.value)}
                      placeholder="Write a sweet caption..."
                      className="w-full mt-1 px-3 py-2 bg-[#fffaf0] border border-[#b89f76] rounded-xs font-handwriting text-xl text-[#3b1219]"
                    />
                  </label>

                  <div>
                    <span className="font-typewriter text-[11px] uppercase tracking-wider text-[#5c0f1e] block mb-1.5">
                      Polaroid Paper Frame
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {PAPER_TONES.map((tone) => (
                        <button
                          key={tone.id}
                          type="button"
                          onClick={() => setPolaroidPaper(tone.hex)}
                          className={`px-2.5 py-1.5 rounded-xs border text-xs font-typewriter flex items-center gap-1.5 cursor-pointer ${
                            polaroidPaper === tone.hex
                              ? "border-[#8b1a2b] bg-[#5c0f1e] text-[#f3e6e0]"
                              : "border-[#b89f76] bg-[#f6eee0] text-[#3b1219]"
                          }`}
                        >
                          <span
                            className="w-3 h-3 rounded-full border border-[#8b1a2b]/40"
                            style={{ backgroundColor: tone.swatch }}
                          />
                          <span>{tone.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Save to Device + Retake */}
                  <div className="flex flex-wrap gap-2.5 pt-1">
                    <PaperButton
                      onClick={handleSaveSinglePolaroid}
                      disabled={savingPolaroid}
                      variant="crimson"
                      className="text-xs px-4"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{savingPolaroid ? "Saving..." : "Save to Device"}</span>
                    </PaperButton>

                    <button
                      type="button"
                      onClick={() => setCapturedDataUrl(null)}
                      className="min-h-[42px] px-3.5 py-1.5 rounded-xs bg-[#f6eee0] border border-[#b89f76] text-[#5c0f1e] hover:bg-[#eadcc2] font-typewriter text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Retake</span>
                    </button>
                  </div>

                  {/* Add straight into Photo Booth Strip */}
                  <div className="pt-3 border-t border-[#8b1a2b]/20">
                    <p className="font-typewriter text-[11px] text-[#5c0f1e] mb-2">
                      Or place this Polaroid into the 4-Frame Strip:
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {[0, 1, 2, 3].map((idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handlePlaceCapturedIntoStrip(idx)}
                          className="px-3 py-1.5 rounded-xs bg-[#24080e] hover:bg-[#5c0f1e] border border-[#c9a45c]/70 text-[#e8dcc4] font-typewriter text-[11px] cursor-pointer transition-colors"
                        >
                          Frame {idx + 1}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* ============================================================
             TAB 2: CUSTOMIZE YOUR 4-FRAME PHOTO BOOTH STRIP
             ============================================================ */
          <div className="space-y-4">
            {/* Frame Selector Tabs (Frames 1–4) */}
            <div className="grid grid-cols-4 gap-2">
              {stripFrames.slice(0, 4).map((frame, idx) => (
                <button
                  key={frame.id}
                  type="button"
                  onClick={() => setSelectedSlot(idx)}
                  className={`p-1.5 rounded-xs border text-center cursor-pointer transition-all ${
                    selectedSlot === idx
                      ? "bg-[#5c0f1e] border-[#c9a45c] text-[#f3e6e0] shadow-md"
                      : "bg-[#f6eee0] border-[#b89f76] text-[#3b1219] hover:bg-[#eadcc2]"
                  }`}
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#1a080b] mb-1">
                    <img
                      src={resolvePhotoSrc(frame.src)}
                      alt={frame.label}
                      style={{ filter: getFilmFilterCss(filmFilter) }}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="font-typewriter text-[10px] uppercase">Frame {idx + 1}</span>
                </button>
              ))}
            </div>

            {/* Active Slot Controls */}
            {activeSlotPhoto && (
              <div className="p-3.5 bg-[#f4ead7] border border-[#b89f76] rounded-xs space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-typewriter text-xs font-bold text-[#5c0f1e]">
                    Editing Frame {selectedSlot + 1}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setTab("camera")}
                      className="px-2.5 py-1 rounded-xs bg-[#5c0f1e] text-[#f3e6e0] font-typewriter text-[11px] flex items-center gap-1 cursor-pointer"
                    >
                      <Camera className="w-3 h-3 text-[#e8a7b5]" />
                      <span>Click New Polaroid</span>
                    </button>
                    <label className="px-2.5 py-1 rounded-xs bg-[#fffaf0] border border-[#b89f76] text-[#5c0f1e] font-typewriter text-[11px] flex items-center gap-1 cursor-pointer">
                      <Upload className="w-3 h-3" />
                      <span>Upload Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleUploadPolaroidFile(e, "slot")}
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>

                {/* Pick from existing scrapbook photos */}
                <div>
                  <p className="font-typewriter text-[10px] uppercase tracking-wider text-[#8b1a2b] mb-1.5">
                    Pick From Your Memories ({config.photos.length} photos)
                  </p>
                  <div className="grid grid-cols-5 sm:grid-cols-8 gap-1.5 max-h-36 overflow-y-auto p-1 bg-[#ede0c8] border border-[#cbb692]">
                    {config.photos.map((photo) => {
                      const isSelected = activeSlotPhoto.src === photo.src;
                      return (
                        <button
                          key={photo.id}
                          type="button"
                          title={photo.caption || photo.label}
                          onClick={() => {
                            triggerGentleHaptic(6);
                            onUpdateSlot(selectedSlot, {
                              ...activeSlotPhoto,
                              src: photo.src,
                              label: photo.label,
                              caption: photo.caption,
                              objectPosition: photo.objectPosition,
                            });
                          }}
                          className={`relative aspect-square overflow-hidden border-2 cursor-pointer transition-transform hover:scale-105 ${
                            isSelected ? "border-[#8b1a2b] ring-1 ring-[#c9a45c]" : "border-transparent"
                          }`}
                        >
                          <img
                            src={resolvePhotoSrc(photo.src)}
                            alt={photo.label}
                            loading="lazy"
                            className="w-full h-full object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Caption for active slot */}
                <label className="block">
                  <span className="font-typewriter text-[10px] uppercase tracking-wider text-[#5c0f1e]">
                    Frame {selectedSlot + 1} Caption
                  </span>
                  <input
                    type="text"
                    value={activeSlotPhoto.caption}
                    onChange={(e) =>
                      onUpdateSlot(selectedSlot, {
                        ...activeSlotPhoto,
                        caption: e.target.value,
                      })
                    }
                    className="w-full mt-0.5 px-2.5 py-1.5 bg-[#fffaf0] border border-[#b89f76] rounded-xs font-handwriting text-lg text-[#3b1219]"
                  />
                </label>
              </div>
            )}

            {/* Strip Paper, Filter & Footer Signature */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <span className="font-typewriter text-[10px] uppercase tracking-wider text-[#5c0f1e] block mb-1">
                  Strip Paper Style
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {PAPER_TONES.map((tone) => (
                    <button
                      key={tone.id}
                      type="button"
                      onClick={() => onChangePaperTheme(tone.id)}
                      className={`px-2.5 py-1 rounded-xs border text-[11px] font-typewriter flex items-center gap-1 cursor-pointer ${
                        paperTheme === tone.id
                          ? "bg-[#5c0f1e] text-[#f3e6e0] border-[#c9a45c]"
                          : "bg-[#f6eee0] text-[#3b1219] border-[#b89f76]"
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-[#8b1a2b]/40"
                        style={{ backgroundColor: tone.swatch }}
                      />
                      <span>{tone.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="font-typewriter text-[10px] uppercase tracking-wider text-[#5c0f1e] block mb-1">
                  Film Filter
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {FILM_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onChangeFilmFilter(preset.id)}
                      className={`px-2.5 py-1 rounded-xs border text-[11px] font-typewriter cursor-pointer ${
                        filmFilter === preset.id
                          ? "bg-[#5c0f1e] text-[#f3e6e0] border-[#c9a45c]"
                          : "bg-[#f6eee0] text-[#3b1219] border-[#b89f76]"
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <label className="block">
              <span className="font-typewriter text-[10px] uppercase tracking-wider text-[#5c0f1e]">
                Strip Footer Note
              </span>
              <input
                type="text"
                value={footerText}
                maxLength={48}
                onChange={(e) => onChangeFooterText(e.target.value)}
                className="w-full mt-0.5 px-2.5 py-1.5 bg-[#fffaf0] border border-[#b89f76] rounded-xs font-handwriting text-lg text-[#3b1219]"
              />
            </label>

            {/* Footer Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#8b1a2b]/20">
              <span className="font-serif-italic text-xs text-[#5c0f1e]/85 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-[#c9a45c]" />
                Changes update your strip live!
              </span>

              <PaperButton
                onClick={onSaveStrip}
                disabled={savingStrip}
                variant="crimson"
                className="text-xs px-4"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{savingStrip ? "Saving..." : "Save to Device"}</span>
              </PaperButton>
            </div>
          </div>
        )}
      </div>
    </AccessibleModal>
  );
};
