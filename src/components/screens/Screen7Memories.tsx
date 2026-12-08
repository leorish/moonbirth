import React, { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { Film, HelpCircle, Music, Shuffle, Sparkles } from "lucide-react";
import { PhotoItem } from "../../config/birthdayConfig";
import { getQuoteDisplayText } from "../../config/loveNotesData";
import { useBirthdayConfig } from "../../context/ConfigContext";
import { useFlowerCompanion } from "../../context/FlowerCompanionProvider";
import { audioEngine, triggerGentleHaptic } from "../../utils/audioEngine";
import { MOTION_SPRING } from "../../utils/motionSystem";
import { AccessibleModal } from "../AccessibleModal";
import { EyesMoonlightExperience } from "../EyesMoonlightExperience";
import { FunnyStickerStrip, TwoTruthsGameModal } from "../ExtrasWidgets";
import { InteractivePolaroid } from "../InteractivePolaroid";
import { LittlePrachiMemory } from "../LittlePrachiMemory";
import { LoveNotesCollection } from "../LoveNotesCollection";
import { useAudioSnapshot } from "../MusicControlPopover";
import { PolaroidLightbox } from "../PolaroidLightbox";
import { QuotesCollectionSection } from "../QuotesDrawerSection";
import { BackgroundLayer, PaperButton, ScrapbookPhoto } from "../ScrapbookPrimitives";
import {
  PrachiStickerSvg,
  SpiralNotebookSvg,
  VintageCameraSvg,
} from "../SvgIllustrations";

interface Screen7Props {
  onBack: () => void;
  onNext: () => void;
}

export const Screen7Memories: React.FC<Screen7Props> = ({ onBack, onNext }) => {
  const { config, markSecretUnlocked, effectiveMotionEnabled } = useBirthdayConfig();
  const { triggerFlowerReaction } = useFlowerCompanion();
  const audioSnap = useAudioSnapshot();
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [timelineOpen, setTimelineOpen] = useState(false);
  const [starSecretOpen, setStarSecretOpen] = useState(false);
  const [twoTruthsOpen, setTwoTruthsOpen] = useState(false);

  // Ordered & shuffleable personal Polaroid gallery
  const [displayPhotos, setDisplayPhotos] = useState<PhotoItem[]>(() => config.photos);

  useEffect(() => {
    setDisplayPhotos(config.photos);
  }, [config.photos]);

  const quoteLookup = useMemo(() => {
    const map = new Map<string, string>();
    for (const q of [...config.originalQuotes, ...config.unfinishedSayings]) {
      map.set(q.id, getQuoteDisplayText(q));
    }
    return map;
  }, [config.originalQuotes, config.unfinishedSayings]);

  const resolveBackQuote = (photo: PhotoItem): string | undefined => {
    if (photo.quoteId && quoteLookup.has(photo.quoteId)) {
      return quoteLookup.get(photo.quoteId);
    }
    return photo.backNote;
  };

  const handleShuffleMemories = () => {
    triggerGentleHaptic(12);
    audioEngine.playSoftChime();
    setDisplayPhotos((prev) => {
      const next = [...prev];
      for (let i = next.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [next[i], next[j]] = [next[j], next[i]];
      }
      return next;
    });
  };

  const openPhotoInLightbox = (photo: PhotoItem) => {
    triggerGentleHaptic(8);
    triggerFlowerReaction("PHOTO_VIEWED");
    const idx = displayPhotos.findIndex((p) => p.id === photo.id);
    setLightboxIdx(idx >= 0 ? idx : 0);
  };

  const polaroidPhotos = displayPhotos.slice(0, Math.max(6, displayPhotos.length - 3));
  const filmStripPhotos = displayPhotos.slice(polaroidPhotos.length);
  const layoutMode = config.gallerySettings.layoutMode;

  const gridClass =
    layoutMode === "stack"
      ? "grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-2xl mx-auto"
      : layoutMode === "editorial"
      ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
      : "grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-5";

  return (
    <BackgroundLayer theme="gingham">
      <div className="pointer-events-none hidden md:block absolute top-16 left-4 opacity-45 -rotate-12">
        <SpiralNotebookSvg className="w-36 h-40" />
      </div>
      <div className="pointer-events-none hidden md:block absolute bottom-12 right-4 opacity-50 rotate-12">
        <VintageCameraSvg className="w-28 h-24" />
      </div>

      {/* Header + Stickers + Interactive Controls */}
      <div className="relative w-full max-w-5xl flex flex-col items-center mb-6 z-10">
        <div className="flex flex-wrap items-center justify-center gap-3 mb-2">
          <span className="px-3 py-1 bg-[#e8dcc4] text-[#3b1219] font-handwriting text-lg -rotate-3 shadow-md border border-[#b89f76]">
            love of my life ♥
          </span>
          <h2 className="font-script text-4xl sm:text-5xl text-[#f3e6e0] drop-shadow">
            {config.gallerySettings.polaroidGalleryTitle || "Our Memories"}
          </h2>
          <span className="font-script text-3xl sm:text-4xl text-[#e8a7b5] rotate-3 drop-shadow">
            love you
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5 mt-1">
          <p className="font-typewriter text-xs sm:text-sm text-[#e8dcc4]/85 text-center">
            Tap any Polaroid to view &amp; swipe, or press “Turn Me Over” for its handwritten note
          </p>
          {(audioSnap.autoplayBlocked ||
            (!audioSnap.musicEnabled && audioSnap.selectedMusicMode !== "QUIET")) && (
            <button
              type="button"
              onClick={() => {
                triggerGentleHaptic(8);
                void audioEngine.playGramophoneRaabta(false);
              }}
              className="min-h-[40px] px-3.5 py-1.5 rounded-sm bg-[#5c0f1e]/90 border border-[#c9a45c]/75 text-[#f3e6e0] hover:bg-[#8b1a2b] font-typewriter text-xs flex items-center gap-1.5 cursor-pointer shadow-md transition-colors"
            >
              <Music className="w-3.5 h-3.5 text-[#e8a7b5]" />
              <span>Play Raabta</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleShuffleMemories}
            className="min-h-[40px] px-3.5 py-1.5 rounded-sm bg-[#24080e]/90 border border-[#c9a45c]/70 text-[#e8dcc4] hover:text-[#e8a7b5] font-typewriter text-xs flex items-center gap-1.5 cursor-pointer shadow-md transition-colors"
          >
            <Shuffle className="w-3.5 h-3.5 text-[#c9a45c]" />
            <span>Shuffle Our Memories</span>
          </button>
          {config.enableMemoryTimeline && (
            <button
              type="button"
              onClick={() => setTimelineOpen(true)}
              className="min-h-[40px] px-3.5 py-1.5 rounded-sm bg-[#24080e]/90 border border-[#c9a45c]/70 text-[#e8dcc4] hover:text-[#e8a7b5] font-typewriter text-xs flex items-center gap-1.5 cursor-pointer shadow-md transition-colors"
            >
              <Film className="w-3.5 h-3.5 text-[#c9a45c]" />
              <span>Our Little Timeline</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setTwoTruthsOpen(true)}
            className="min-h-[40px] px-3.5 py-1.5 rounded-sm bg-[#8b1a2b]/90 border border-[#c9a45c]/70 text-[#f3e6e0] hover:bg-[#a11f34] font-typewriter text-xs flex items-center gap-1.5 cursor-pointer shadow-md transition-colors"
          >
            <HelpCircle className="w-3.5 h-3.5 text-[#e8a7b5]" />
            <span>Two Truths &amp; a Silly Lie</span>
          </button>
        </div>
      </div>

      {/* Main Polaroid Gallery + Side Film Strip */}
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-start z-10">
        <div className={`lg:col-span-9 ${gridClass}`}>
          {polaroidPhotos.map((photo, i) => (
            <InteractivePolaroid
              key={photo.id}
              photo={photo}
              backQuote={resolveBackQuote(photo)}
              index={i}
              onOpen={openPhotoInLightbox}
              showFlipButton
              showSaveButton
            />
          ))}
        </div>

        {/* Right Side: Classic Film Strip + Secret Golden Star + Stickers */}
        <div className="lg:col-span-3 flex flex-col items-center gap-5">
          <div className="w-full max-w-[235px] bg-[#14070a] border-2 border-[#3b1c22] p-3 shadow-[0_18px_36px_rgba(0,0,0,0.75)]">
            <div className="flex items-center justify-between text-[10px] font-typewriter text-[#e8dcc4]/65 mb-2 px-1">
              <span>FILM · 16</span>
              <button
                type="button"
                onClick={() => {
                  triggerGentleHaptic(10);
                  audioEngine.playSparkleSound();
                  markSecretUnlocked("frameStar");
                  setStarSecretOpen(true);
                  triggerFlowerReaction("SECRET_FOUND", { force: true });
                }}
                aria-label="Tap tiny golden star"
                title="✨"
                className="min-w-[28px] min-h-[28px] flex items-center justify-center text-[#c9a45c]/75 hover:text-[#e8a7b5] hover:scale-125 transition-all cursor-pointer"
              >
                ★
              </button>
              <span>09·12</span>
            </div>
            <div className="space-y-3">
              {filmStripPhotos.map((photo) => (
                <motion.button
                  key={photo.id}
                  type="button"
                  whileHover={effectiveMotionEnabled ? { scale: 1.025 } : undefined}
                  whileTap={{ scale: 0.98 }}
                  transition={MOTION_SPRING.tactile}
                  onClick={() => openPhotoInLightbox(photo)}
                  aria-label={`View ${photo.label}: ${photo.caption}`}
                  className="w-full block border border-[#e8dcc4]/30 hover:border-[#e8a7b5] transition-colors cursor-pointer"
                >
                  <ScrapbookPhoto photo={photo} aspectClass="aspect-[4/3]" />
                </motion.button>
              ))}
            </div>
          </div>

          <div className="torn-top-edge paper-surface px-4 py-3 -rotate-2 shadow-lg flex items-center gap-2.5 max-w-[235px]">
            <PrachiStickerSvg className="w-10 h-10 shrink-0" />
            <span className="font-handwriting text-base text-[#5c0f1e] leading-tight">
              Every frame with you is magic
            </span>
          </div>

          <FunnyStickerStrip />
        </div>
      </div>

      {/* LOVE NOTES — A LITTLE MORE THAN LOVE (3 Editorial Chapters + My Favourite Chaos) */}
      {config.gallerySettings.showLoveNotes && (
        <LoveNotesCollection onOpenPhoto={openPhotoInLightbox} />
      )}

      {/* EYES & MOONLIGHT EXPERIENCE */}
      {config.gallerySettings.showEyesMoonlight && <EyesMoonlightExperience />}

      {/* LITTLE PRACHI — THEN AND NOW */}
      {config.gallerySettings.showLittlePrachi && (
        <LittlePrachiMemory onOpenPhoto={openPhotoInLightbox} />
      )}

      {/* ALL 10 ORIGINAL QUOTES, 12 UNFINISHED SAYINGS & ARTWORK KEEPSAKES */}
      <QuotesCollectionSection />

      {/* Navigation */}
      <div className="mt-10 flex flex-wrap items-center justify-center gap-4 z-10">
        <PaperButton onClick={onBack} variant="cream" className="px-5 text-sm">
          <span aria-hidden="true">←</span>
          <span>Back</span>
        </PaperButton>
        <PaperButton onClick={onNext} variant="crimson">
          <span>Next</span>
          <span aria-hidden="true">➜</span>
        </PaperButton>
      </div>

      {/* Full-Screen Swipeable Polaroid Lightbox */}
      <PolaroidLightbox
        photos={displayPhotos}
        activeIndex={lightboxIdx}
        onChangeIndex={setLightboxIdx}
        onClose={() => setLightboxIdx(null)}
        resolveBackQuote={resolveBackQuote}
      />

      {/* Our Little Timeline Modal */}
      <AccessibleModal
        isOpen={timelineOpen}
        onClose={() => setTimelineOpen(false)}
        ariaLabel="Our Little Timeline"
        maxWidthClass="max-w-2xl"
      >
        <div>
          <h3 className="font-script text-4xl text-[#5c0f1e] text-center mb-1">
            Our Little Timeline
          </h3>
          <p className="font-typewriter text-xs text-[#8b1a2b] text-center mb-5">
            Sweet chapters along the way
          </p>

          <div className="space-y-4 border-l-2 border-dashed border-[#8b1a2b]/45 pl-4 ml-2">
            {config.memoryTimeline.map((entry, idx) => {
              const photo =
                displayPhotos.find((p) => p.id === entry.photoId) ||
                displayPhotos[idx % displayPhotos.length];
              return (
                <div
                  key={entry.id}
                  className="relative bg-[#f4ead7] p-3.5 border border-[#cbb692] shadow-sm flex flex-col sm:flex-row gap-4 items-center"
                >
                  <span
                    aria-hidden="true"
                    className="absolute -left-[25px] top-5 w-4 h-4 rounded-full bg-[#8b1a2b] text-[#f3e6e0] text-[9px] flex items-center justify-center"
                  >
                    ♥
                  </span>
                  <div className="w-24 h-24 shrink-0 border border-[#8b1a2b]/30">
                    <ScrapbookPhoto photo={photo} aspectClass="w-full h-full" />
                  </div>
                  <div className="text-center sm:text-left">
                    <p className="font-typewriter text-xs text-[#8b1a2b] font-bold">
                      {entry.title}
                      {entry.date ? ` · ${entry.date}` : ""}
                      {entry.location ? ` · ${entry.location}` : ""}
                    </p>
                    <p className="font-handwriting text-2xl text-[#3b1219] mt-1">
                      {entry.caption}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </AccessibleModal>

      {/* Secret Golden Star Modal */}
      <AccessibleModal
        isOpen={starSecretOpen}
        onClose={() => setStarSecretOpen(false)}
        ariaLabel="Hidden star message"
        maxWidthClass="max-w-sm"
      >
        <div className="text-center py-2">
          <Sparkles className="w-8 h-8 text-[#c9a45c] mx-auto mb-2" />
          <h3 className="font-script text-3xl text-[#5c0f1e] mb-2">
            Hidden Star Found!
          </h3>
          <p className="font-handwriting text-2xl text-[#3b1219]">
            {config.hiddenMessages.frameStar}
          </p>
        </div>
      </AccessibleModal>

      <TwoTruthsGameModal
        isOpen={twoTruthsOpen}
        onClose={() => setTwoTruthsOpen(false)}
      />
    </BackgroundLayer>
  );
};
