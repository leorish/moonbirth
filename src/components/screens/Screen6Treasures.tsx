import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ChevronLeft,
  ChevronRight,
  Play,
  Square,
  Check,
  Music,
  Sparkles,
} from "lucide-react";
import { useBirthdayConfig } from "../../context/ConfigContext";
import { useFlowerCompanion } from "../../context/FlowerCompanionProvider";
import { audioEngine, triggerGentleHaptic } from "../../utils/audioEngine";
import { MOTION_EASE, MOTION_SPRING } from "../../utils/motionSystem";
import { AccessibleModal } from "../AccessibleModal";
import { BackgroundLayer, PaperButton, ScrapbookPhoto } from "../ScrapbookPrimitives";
import { VintageGramophoneModal } from "../VintageGramophoneModal";
import {
  GlassJar16Svg,
  GramophoneSvg,
  LaceTrimSvg,
  MusicBoxSvg,
  PrachiStickerSvg,
  RedLilySvg,
  VintageCameraSvg,
  WaxSealEnvelopeSvg,
} from "../SvgIllustrations";

interface Screen6Props {
  onBack: () => void;
  onNext: () => void;
}

type KeepsakeKey = "camera" | "gramophone" | "lily" | "envelope" | "jar" | "musicbox";

export const Screen6Treasures: React.FC<Screen6Props> = ({ onBack, onNext }) => {
  const {
    config,
    progress,
    markKeepsakeOpened,
    markJarNoteRead,
    effectiveMotionEnabled,
  } = useBirthdayConfig();
  const { triggerFlowerReaction, setPausedForMedia } = useFlowerCompanion();

  const [activeModal, setActiveModal] = useState<KeepsakeKey | null>(null);
  const [carouselIdx, setCarouselIdx] = useState(0);

  // Music Box State
  const [musicBoxOpen, setMusicBoxOpen] = useState(false);
  const [musicBoxPlaying, setMusicBoxPlaying] = useState(false);
  const stopMusicBoxRef = useRef<(() => void) | null>(null);
  const musicBoxTimerRef = useRef<number | null>(null);

  // Secret Jar State
  const [selectedJarNoteIdx, setSelectedJarNoteIdx] = useState<number | null>(null);

  const coreKeys = ["camera", "gramophone", "lily", "envelope"] as const;
  const openedCoreCount = coreKeys.filter((k) =>
    progress.openedKeepsakes.includes(k)
  ).length;
  const allCoreOpened = openedCoreCount === 4;

  const openModal = (key: KeepsakeKey) => {
    triggerGentleHaptic(10);
    if (key === "camera" || key === "gramophone" || key === "lily" || key === "envelope") {
      markKeepsakeOpened(key);
      // Gramophone triggers its own dedicated opening reaction inside VintageGramophoneModal
      if (key !== "gramophone") {
        triggerFlowerReaction("MEMORY_DISCOVERED");
      }
    }
    setActiveModal(key);
    if (key === "musicbox") {
      triggerFlowerReaction("MEMORY_DISCOVERED");
      if (musicBoxTimerRef.current !== null) window.clearTimeout(musicBoxTimerRef.current);
      musicBoxTimerRef.current = window.setTimeout(() => {
        musicBoxTimerRef.current = null;
        setMusicBoxOpen(true);
      }, 120);
    }
  };

  const closeModal = () => {
    if (musicBoxTimerRef.current !== null) {
      window.clearTimeout(musicBoxTimerRef.current);
      musicBoxTimerRef.current = null;
    }
    audioEngine.setPausedForVoice(false);
    audioEngine.setPausedForGramophone(false);
    setPausedForMedia(false);

    stopMusicBoxRef.current?.();
    stopMusicBoxRef.current = null;
    setMusicBoxPlaying(false);
    setMusicBoxOpen(false);
    setActiveModal(null);
  };

  useEffect(() => {
    return () => {
      if (musicBoxTimerRef.current !== null) {
        window.clearTimeout(musicBoxTimerRef.current);
      }
      stopMusicBoxRef.current?.();
      audioEngine.setPausedForVoice(false);
      audioEngine.setPausedForGramophone(false);
      setPausedForMedia(false);
    };
  }, [setPausedForMedia]);

  const toggleMusicBox = () => {
    if (musicBoxPlaying) {
      stopMusicBoxRef.current?.();
      stopMusicBoxRef.current = null;
      setMusicBoxPlaying(false);
    } else {
      setMusicBoxPlaying(true);
      stopMusicBoxRef.current = audioEngine.playMusicBoxPreview(() => {
        setMusicBoxPlaying(false);
        stopMusicBoxRef.current = null;
      });
    }
  };

  const items: Array<{
    key: "camera" | "gramophone" | "lily" | "envelope";
    title: string;
    subtitle: string;
    tilt: string;
    renderIcon: () => React.ReactNode;
  }> = [
    {
      key: "camera",
      title: "Vintage Camera",
      subtitle: "Polaroid reel",
      tilt: "-rotate-2",
      renderIcon: () => <VintageCameraSvg className="w-20 h-20 sm:w-24 sm:h-24" />,
    },
    {
      key: "gramophone",
      title: "Gramophone",
      subtitle: "Our song · Raabta",
      tilt: "rotate-2",
      renderIcon: () => <GramophoneSvg className="w-20 h-20 sm:w-24 sm:h-24" />,
    },
    {
      key: "lily",
      title: "Red Lily",
      subtitle: "Why you're special",
      tilt: "rotate-1",
      renderIcon: () => <RedLilySvg className="w-20 h-20 sm:w-24 sm:h-24" />,
    },
    {
      key: "envelope",
      title: "Wax-Sealed Note",
      subtitle: `Just for ${config.girlName}`,
      tilt: "-rotate-2",
      renderIcon: () => <WaxSealEnvelopeSvg className="w-20 h-20 sm:w-24 sm:h-24" />,
    },
  ];

  return (
    <BackgroundLayer theme="gingham">
      <div className="pointer-events-none fixed top-11 left-0 right-0 z-10 opacity-85">
        <LaceTrimSvg className="w-full h-5 sm:h-6" />
      </div>
      <div className="pointer-events-none fixed bottom-0 left-0 right-0 z-10 opacity-85 rotate-180">
        <LaceTrimSvg className="w-full h-5 sm:h-6" />
      </div>

      {/* Headings */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-5 sm:mb-7 z-10 mt-2"
      >
        <h2 className="font-script text-4xl sm:text-5xl text-[#f3e6e0] drop-shadow">
          These are for you
        </h2>
        <p className="font-serif-italic text-sm sm:text-base text-[#e8a7b5] mt-1">
          Click to open each keepsake ({openedCoreCount}/4 explored)
        </p>
      </motion.div>

      {/* 4 Main Keepsake Heart Frames */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 w-full max-w-4xl z-10">
        {items.map((item, idx) => {
          const isOpened = progress.openedKeepsakes.includes(item.key);
          return (
            <motion.button
              key={item.key}
              type="button"
              onClick={() => openModal(item.key)}
              initial={effectiveMotionEnabled ? { opacity: 0, y: 16 } : { opacity: 1 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: effectiveMotionEnabled ? 0.06 + idx * 0.065 : 0,
                duration: 0.45,
                ease: MOTION_EASE.silk,
              }}
              whileHover={effectiveMotionEnabled ? { scale: 1.04, y: -3, transition: MOTION_SPRING.tactile } : undefined}
              whileTap={{ scale: 0.965 }}
              aria-label={`Open ${item.title}: ${item.subtitle}`}
              className={`relative flex flex-col items-center justify-center p-3 sm:p-4 cursor-pointer group ${item.tilt}`}
            >
              <div className="relative w-36 h-36 sm:w-44 sm:h-44 flex items-center justify-center">
                <svg
                  viewBox="0 0 180 170"
                  className="absolute inset-0 w-full h-full drop-shadow-[0_12px_22px_rgba(0,0,0,0.55)]"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M90 38 C72 10, 18 14, 18 58 C18 98, 90 152, 90 152 C90 152, 162 98, 162 58 C162 14, 108 10, 90 38 Z"
                    fill="#e8dcc4"
                    stroke="#f3e6e0"
                    strokeWidth="6"
                    strokeDasharray="6 4"
                  />
                  <path
                    d="M90 46 C75 22, 28 25, 28 60 C28 94, 90 140, 90 140 C90 140, 152 94, 152 60 C152 25, 105 22, 90 46 Z"
                    fill="#f4ead7"
                    stroke="#8b1a2b"
                    strokeWidth="1.2"
                    strokeDasharray="3 3"
                    opacity="0.7"
                  />
                </svg>

                <div className="relative z-10 -mt-2 transition-transform duration-200 group-hover:scale-105">
                  {item.renderIcon()}
                </div>

                {isOpened && (
                  <span
                    aria-label="Explored"
                    className="absolute top-2 right-2 z-20 w-7 h-7 rounded-full bg-[#8b1a2b] border border-[#c9a45c] text-[#f3e6e0] flex items-center justify-center shadow-md"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </span>
                )}
              </div>

              <span className="mt-1 font-handwriting text-xl text-[#f3e6e0] drop-shadow">
                {item.title}
              </span>
              <span className="font-typewriter text-[11px] text-[#e8a7b5]/90">
                {item.subtitle}
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* Navigation Row */}
      <div className="mt-7 flex flex-wrap items-center justify-center gap-4 z-10">
        <PaperButton onClick={onBack} variant="cream" className="px-5 text-sm">
          <span aria-hidden="true">←</span>
          <span>Back</span>
        </PaperButton>

        {allCoreOpened ? (
          <PaperButton onClick={onNext} variant="crimson">
            <span>Next</span>
            <span aria-hidden="true">➜</span>
          </PaperButton>
        ) : (
          <button
            type="button"
            onClick={onNext}
            className="min-h-[44px] px-4 py-2 font-typewriter text-xs text-[#e8dcc4]/80 hover:text-[#f3e6e0] underline cursor-pointer"
          >
            Skip exploration ➜
          </button>
        )}
      </div>

      {/* ============ KEEPSAKE MODALS ============ */}

      {/* 1. CAMERA POLAROID CAROUSEL MODAL */}
      <AccessibleModal
        isOpen={activeModal === "camera"}
        onClose={closeModal}
        ariaLabel="Vintage Camera Polaroid Gallery"
        maxWidthClass="max-w-md"
      >
        <div className="text-center">
          <h3 className="font-script text-3xl text-[#5c0f1e] mb-3">
            Snapshots of Us
          </h3>
          <div className="relative bg-[#f7f1e5] p-3 pb-5 shadow-md border border-[#cbb692] max-w-[270px] mx-auto -rotate-1">
            <div
              aria-hidden="true"
              className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-14 h-4 bg-[#d6c297]/85 rotate-1"
            />
            <ScrapbookPhoto
              photo={config.photos[carouselIdx] || config.photos[0]}
              aspectClass="aspect-square"
            />
            <p className="font-handwriting text-xl text-[#3b1219] mt-2">
              {config.photos[carouselIdx]?.caption}
            </p>
          </div>
          <div className="flex items-center justify-center gap-4 mt-4">
            <button
              type="button"
              onClick={() =>
                setCarouselIdx((i) => (i - 1 + config.photos.length) % config.photos.length)
              }
              aria-label="Previous photo"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full border border-[#8b1a2b]/40 text-[#5c0f1e] hover:bg-[#8b1a2b] hover:text-[#f3e6e0] cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="font-typewriter text-xs text-[#5c0f1e] tabular-nums">
              {carouselIdx + 1} / {config.photos.length}
            </span>
            <button
              type="button"
              onClick={() => setCarouselIdx((i) => (i + 1) % config.photos.length)}
              aria-label="Next photo"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full border border-[#8b1a2b]/40 text-[#5c0f1e] hover:bg-[#8b1a2b] hover:text-[#f3e6e0] cursor-pointer transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </AccessibleModal>

      {/* 2. OUR LITTLE GRAMOPHONE MODAL — RAABTA */}
      <VintageGramophoneModal
        isOpen={activeModal === "gramophone"}
        onClose={closeModal}
      />

      {/* 3. LILY MODAL */}
      <AccessibleModal
        isOpen={activeModal === "lily"}
        onClose={closeModal}
        ariaLabel="Why I Love You Card"
        maxWidthClass="max-w-md"
      >
        <div>
          <div className="flex items-center gap-3 mb-4">
            <PrachiStickerSvg className="w-12 h-12 shrink-0" />
            <div>
              <h3 className="font-script text-3xl text-[#5c0f1e] leading-none">
                Why I Love You
              </h3>
              <p className="font-handwriting text-base text-[#8b1a2b]">
                Three of a million reasons
              </p>
            </div>
          </div>
          <ol className="space-y-3 font-typewriter text-sm text-[#3b1219]">
            {config.whyILoveYou.map((reason, i) => (
              <li
                key={i}
                className="p-3 bg-[#f4ead7]/80 border border-[#cbb692] flex items-start gap-2.5"
              >
                <span className="text-[#8b1a2b] font-bold">0{i + 1}.</span>
                <span>{reason}</span>
              </li>
            ))}
          </ol>
        </div>
      </AccessibleModal>

      {/* 4. WAX-SEALED ENVELOPE NOTE MODAL */}
      <AccessibleModal
        isOpen={activeModal === "envelope"}
        onClose={closeModal}
        ariaLabel="Secret Handwritten Note"
        maxWidthClass="max-w-md"
      >
        <div className="text-center">
          <h3 className="font-script text-3xl text-[#5c0f1e] mb-3">
            A Secret Note
          </h3>
          <div className="border border-[#8b1a2b]/30 bg-[#f6eedf] p-5 text-left">
            <p className="font-handwriting text-2xl leading-snug text-[#3b1219]">
              &ldquo;{config.envelopeNote}&rdquo;
            </p>
            <p className="font-handwriting text-xl text-[#8b1a2b] text-right mt-4">
              — {config.yourName}
            </p>
          </div>
        </div>
      </AccessibleModal>

      {/* 5. INTERACTIVE MUSIC BOX MODAL */}
      <AccessibleModal
        isOpen={activeModal === "musicbox"}
        onClose={closeModal}
        ariaLabel="Vintage Interactive Music Box"
        maxWidthClass="max-w-md"
      >
        <div className="text-center">
          <h3 className="font-script text-3xl text-[#5c0f1e] mb-1">
            Antique Music Box
          </h3>
          <p className="font-handwriting text-lg text-[#8b1a2b] mb-3">
            Watch the little brass cylinder turn
          </p>

          <div className="flex justify-center my-2">
            <MusicBoxSvg
              className="w-48 h-40"
              isOpen={musicBoxOpen}
              isPlaying={musicBoxPlaying}
            />
          </div>

          <div className="mt-4 flex justify-center">
            <PaperButton onClick={toggleMusicBox} variant="crimson">
              {musicBoxPlaying ? (
                <>
                  <Square className="w-4 h-4 fill-current" />
                  <span>Stop Music Box</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>Wind &amp; Play</span>
                </>
              )}
            </PaperButton>
          </div>
        </div>
      </AccessibleModal>

      {/* 6. THE JAR OF 16 REASONS FULL-PAPER MODAL */}
      <AccessibleModal
        isOpen={activeModal === "jar"}
        onClose={closeModal}
        ariaLabel="The Jar of 16 Reasons"
        maxWidthClass="max-w-2xl"
      >
        <div className="text-center">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-4">
            <GlassJar16Svg className="w-16 h-20 shrink-0" />
            <div className="text-center sm:text-left">
              <h3 className="font-script text-4xl text-[#5c0f1e] leading-none">
                The Jar of 16 Reasons
              </h3>
              <p className="font-typewriter text-xs text-[#8b1a2b] mt-1">
                Tap any folded paper slip to unfold a reason ({progress.readJarNotes.length}/16 read)
              </p>
            </div>
          </div>

          {/* 16 Folded Paper Notes Grid */}
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5 my-4">
            {config.reasons16.slice(0, 16).map((_, idx) => {
              const isRead = progress.readJarNotes.includes(idx);
              const isSelected = selectedJarNoteIdx === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    triggerGentleHaptic(8);
                    audioEngine.playSoftChime();
                    setSelectedJarNoteIdx(idx);
                    markJarNoteRead(idx);
                    triggerFlowerReaction("JAR_NOTE_OPENED");
                  }}
                  aria-label={`Read note ${idx + 1}${isRead ? " (already read)" : ""}`}
                  className={`min-h-[44px] py-2 px-1 rounded-xs border font-typewriter text-xs transition-all cursor-pointer flex flex-col items-center justify-center ${
                    isSelected
                      ? "bg-[#8b1a2b] text-[#f3e6e0] border-[#c9a45c] scale-105 shadow-md"
                      : isRead
                      ? "bg-[#e8a7b5]/40 text-[#5c0f1e] border-[#8b1a2b]/50"
                      : "bg-[#f7f0e2] text-[#3b1219] border-[#b89f76] hover:bg-[#efe2c8]"
                  }`}
                >
                  <span>#{idx + 1}</span>
                  <span className="text-[10px]">{isRead ? "♥" : "✉"}</span>
                </button>
              );
            })}
          </div>

          {/* Unfolded Selected Note Display */}
          <AnimatePresence mode="wait">
            {selectedJarNoteIdx !== null ? (
              <motion.div
                key={selectedJarNoteIdx}
                initial={effectiveMotionEnabled ? { opacity: 0, rotateX: -18, y: 8 } : { opacity: 1 }}
                animate={{ opacity: 1, rotateX: 0, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.14, ease: MOTION_EASE.exit } }}
                transition={MOTION_SPRING.paper}
                className="p-5 bg-[#fffaf0] border-2 border-dashed border-[#c9a45c] shadow-inner text-left mt-3"
              >
                <span className="font-typewriter text-xs text-[#8b1a2b]">
                  Reason #{selectedJarNoteIdx + 1} of 16
                </span>
                <p className="font-handwriting text-2xl text-[#3b1219] mt-1 leading-snug">
                  {config.reasons16[selectedJarNoteIdx]}
                </p>
              </motion.div>
            ) : (
              <p className="font-handwriting text-xl text-[#5c0f1e]/80 py-4">
                Pick any numbered slip above to unfold it ✨
              </p>
            )}
          </AnimatePresence>
        </div>
      </AccessibleModal>
    </BackgroundLayer>
  );
};
