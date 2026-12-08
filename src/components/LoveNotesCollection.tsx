import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Shuffle, Sparkles } from "lucide-react";
import { PhotoItem } from "../config/birthdayConfig";
import { getQuoteDisplayText } from "../config/loveNotesData";
import { useBirthdayConfig } from "../context/ConfigContext";
import { triggerGentleHaptic } from "../utils/audioEngine";
import { MOTION_EASE, MOTION_SPRING } from "../utils/motionSystem";
import { InteractivePolaroid } from "./InteractivePolaroid";
import { PinkPeonySvg, RedLilySvg } from "./SvgIllustrations";

interface LoveNotesCollectionProps {
  onOpenPhoto: (photo: PhotoItem) => void;
}

type ChapterTab = "01" | "02" | "03";

export const LoveNotesCollection: React.FC<LoveNotesCollectionProps> = ({
  onOpenPhoto,
}) => {
  const { config, effectiveMotionEnabled } = useBirthdayConfig();
  const [activeChapter, setActiveChapter] = useState<ChapterTab>("01");
  const [chaosOrder, setChaosOrder] = useState<number[]>([0, 1, 2, 3, 4]);
  const [revealedChaosNote, setRevealedChaosNote] = useState<string | null>(null);

  const findPhoto = (id: string, fallbackIdx: number): PhotoItem =>
    config.photos.find((p) => p.id === id) ||
    config.photos[fallbackIdx % config.photos.length] ||
    config.photos[0];

  const refMsgA = config.referenceMessages.find((m) => m.code === "A");
  const refMsgB = config.referenceMessages.find((m) => m.code === "B");
  const refMsgC = config.referenceMessages.find((m) => m.code === "C");
  const quoteImpossibleTiming = config.originalQuotes.find((q) => q.id === "orig-3");

  const [chapter1QuoteAlt, setChapter1QuoteAlt] = useState(false);

  // Chapter 1: Matches the Love Notes / 01 editorial reference ("01 / she exists" & daisy smile)
  const ch1Left = findPhoto("photo-she-exists", 8);
  const ch1Right = findPhoto("photo-little-smile", 7);

  // Chapter 2: Leopard-print portraits
  const ch2Left = findPhoto("photo-daydreamer", 4);
  const ch2Right = findPhoto("photo-drama-queen", 5);

  // Chapter 3: My Favourite Chaos moodboard photos
  const chaosBasePhotos = useMemo(
    () => [
      {
        photo: findPhoto("photo-chaotic-one", 1),
        popNote: "Officially certified 100% chaotic & 1000% adorable.",
      },
      {
        photo: findPhoto("photo-favourite-view", 6),
        popNote: "My favourite view in every room, every single time.",
      },
      {
        photo: findPhoto("photo-little-smile", 7),
        popNote: "That little smile could fix the worst Monday in history.",
      },
      {
        photo: findPhoto("photo-little-prachi", 0),
        popNote: "Little Prachi had no idea she'd grow up to be someone's whole world.",
      },
      {
        photo: findPhoto("photo-drama-queen", 5),
        popNote: "A little sunshine, a little trouble, and always my favourite.",
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [config.photos]
  );

  const handleShuffleChaos = () => {
    triggerGentleHaptic(10);
    setChaosOrder((prev) => {
      const next = [...prev];
      for (let i = next.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [next[i], next[j]] = [next[j], next[i]];
      }
      return next;
    });
  };

  return (
    <section
      aria-label="Love Notes editorial collection"
      className="w-full max-w-5xl mx-auto mt-10 sm:mt-14 z-10"
    >
      {/* Editorial Section Masthead */}
      <div className="text-center mb-6">
        <p className="font-typewriter text-[11px] sm:text-xs uppercase tracking-[0.28em] text-[#c9a45c] mb-1.5">
          Three Editorial Chapters
        </p>
        <h3 className="font-serif-editorial text-2xl sm:text-3xl tracking-[0.06em] text-[#f3e6e0] drop-shadow">
          {config.gallerySettings.loveNotesTitle}
        </h3>

        {/* Chapter Selector Pills */}
        <div className="mt-4 inline-flex flex-wrap items-center justify-center gap-2 p-1.5 rounded-sm bg-[#1f060b]/90 border border-[#c9a45c]/45 shadow-lg">
          {(
            [
              { id: "01" as const, label: "01 · The One My Heart Chose" },
              { id: "02" as const, label: "02 · Flowers, Moonlight & You" },
              { id: "03" as const, label: "03 · My Favourite Chaos" },
            ]
          ).map((tab) => {
            const active = activeChapter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  triggerGentleHaptic(8);
                  setActiveChapter(tab.id);
                }}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-xs font-typewriter text-xs transition-colors cursor-pointer ${
                  active
                    ? "bg-[#8b1a2b] text-[#f3e6e0] border border-[#c9a45c]/70 shadow-sm"
                    : "text-[#e8dcc4]/80 hover:text-[#f3e6e0] hover:bg-[#3a0a14]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Chapter Stage */}
      <AnimatePresence mode="wait">
        {activeChapter === "01" && (
          <motion.div
            key="love-notes-01"
            initial={effectiveMotionEnabled ? { opacity: 0, y: 12 } : { opacity: 1 }}
            animate={{ opacity: 1, y: 0 }}
            exit={effectiveMotionEnabled ? { opacity: 0, y: -8 } : { opacity: 0 }}
            transition={{ duration: 0.42, ease: MOTION_EASE.silk }}
            className="relative rounded-sm bg-gradient-to-b from-[#3f0914] via-[#2a060e] to-[#1a0409] border border-[#c9a45c]/50 p-5 sm:p-8 shadow-[0_24px_60px_rgba(0,0,0,0.68)] overflow-hidden"
          >
            {/* Minimal botanical corner accents */}
            <div className="pointer-events-none absolute -top-4 -right-4 opacity-35">
              <RedLilySvg className="w-24 h-24" />
            </div>
            <div className="pointer-events-none absolute -bottom-5 -left-4 opacity-30">
              <PinkPeonySvg className="w-24 h-24" />
            </div>

            <div className="text-center mb-6">
              <span className="font-typewriter text-[11px] uppercase tracking-[0.26em] text-[#c9a45c]">
                LOVE NOTES / 01
              </span>
              <h4 className="font-script text-4xl sm:text-5xl text-[#f3e6e0] mt-1">
                The One My Heart Chose
              </h4>
            </div>

            {/* Two Tilted Vintage Polaroids */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-xl mx-auto mb-7 items-center">
              <InteractivePolaroid
                photo={ch1Left}
                rotation={-3.5}
                index={0}
                onOpen={onOpenPhoto}
                showSaveButton
              />
              <InteractivePolaroid
                photo={ch1Right}
                rotation={3}
                index={1}
                onOpen={onOpenPhoto}
                showSaveButton
              />
            </div>

            {/* Large Elegant Quotation Card */}
            <div className="relative max-w-2xl mx-auto paper-surface p-6 sm:p-9 border border-[#c9a45c]/80 shadow-[0_16px_38px_rgba(0,0,0,0.55)]">
              <div
                aria-hidden="true"
                className="absolute -top-3 left-1/2 -translate-x-1/2 w-24 h-6 bg-[#d6c297]/85 -rotate-1 shadow-xs"
              />
              <div className="border border-[#8b1a2b]/30 p-4 sm:p-6">
                <p className="font-serif-editorial text-sm sm:text-base leading-relaxed text-[#3b1219] whitespace-pre-line text-center">
                  {chapter1QuoteAlt && quoteImpossibleTiming
                    ? getQuoteDisplayText(quoteImpossibleTiming)
                    : refMsgA
                    ? getQuoteDisplayText(refMsgA)
                    : ""}
                </p>

                <div className="mt-5 pt-3 border-t border-[#8b1a2b]/20 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-handwriting text-lg text-[#8b1a2b]">
                    ♥ always &amp; only you
                  </span>
                  {quoteImpossibleTiming && (
                    <button
                      type="button"
                      onClick={() => setChapter1QuoteAlt((v) => !v)}
                      className="font-typewriter text-[11px] text-[#5c0f1e] underline underline-offset-4 hover:text-[#8b1a2b] cursor-pointer"
                    >
                      {chapter1QuoteAlt
                        ? "Read: The One My Heart Chose"
                        : "Read: Impossible Timing"}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeChapter === "02" && (
          <motion.div
            key="love-notes-02"
            initial={effectiveMotionEnabled ? { opacity: 0, y: 12 } : { opacity: 1 }}
            animate={{ opacity: 1, y: 0 }}
            exit={effectiveMotionEnabled ? { opacity: 0, y: -8 } : { opacity: 0 }}
            transition={{ duration: 0.42, ease: MOTION_EASE.silk }}
            className="relative rounded-sm bg-gradient-to-b from-[#3d0a15] via-[#28060d] to-[#170408] border border-[#c9a45c]/50 p-5 sm:p-8 shadow-[0_24px_60px_rgba(0,0,0,0.68)] overflow-hidden"
          >
            {/* Subtle crescent moon accent */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-5 right-6 text-[#c9a45c]/55 text-3xl select-none"
            >
              ☾
            </div>

            <div className="text-center mb-6">
              <span className="font-typewriter text-[11px] uppercase tracking-[0.26em] text-[#c9a45c]">
                LOVE NOTES / 02
              </span>
              <h4 className="font-script text-4xl sm:text-5xl text-[#f3e6e0] mt-1">
                Flowers, Moonlight &amp; You
              </h4>
            </div>

            {/* Two Leopard-Print Polaroids */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-xl mx-auto mb-7 items-center">
              <InteractivePolaroid
                photo={ch2Left}
                rotation={-2.8}
                index={0}
                onOpen={onOpenPhoto}
                showSaveButton
              />
              <InteractivePolaroid
                photo={ch2Right}
                rotation={2.6}
                index={1}
                onOpen={onOpenPhoto}
                showSaveButton
              />
            </div>

            {/* Aged-Cream Poetry Sheet */}
            <div className="relative max-w-2xl mx-auto paper-surface p-6 sm:p-9 border border-[#b89f76] shadow-[0_16px_38px_rgba(0,0,0,0.55)]">
              <div className="flex items-center justify-center gap-2 mb-3 text-[#8b1a2b]/75">
                <Sparkles className="w-3.5 h-3.5 text-[#c9a45c]" />
                <span className="font-typewriter text-[10px] uppercase tracking-[0.22em]">
                  pressed petals &amp; quiet moonlight
                </span>
                <Sparkles className="w-3.5 h-3.5 text-[#c9a45c]" />
              </div>

              <p className="font-serif-italic text-base sm:text-lg leading-relaxed text-[#3b1219] whitespace-pre-line text-center">
                {refMsgB ? getQuoteDisplayText(refMsgB) : ""}
              </p>

              <div className="mt-5 flex items-center justify-between text-[#8b1a2b]">
                <span className="font-handwriting text-xl">✿ for Prachi</span>
                <span className="font-typewriter text-[11px] text-[#5c0f1e]/80">
                  — {config.yourName}
                </span>
              </div>
            </div>
          </motion.div>
        )}

        {activeChapter === "03" && (
          <motion.div
            key="love-notes-03"
            initial={effectiveMotionEnabled ? { opacity: 0, y: 12 } : { opacity: 1 }}
            animate={{ opacity: 1, y: 0 }}
            exit={effectiveMotionEnabled ? { opacity: 0, y: -8 } : { opacity: 0 }}
            transition={{ duration: 0.42, ease: MOTION_EASE.silk }}
            className="relative rounded-sm bg-gradient-to-b from-[#450b17] via-[#2b060f] to-[#190409] border border-[#c9a45c]/50 p-5 sm:p-8 shadow-[0_24px_60px_rgba(0,0,0,0.68)]"
          >
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mb-6">
              <div className="text-center sm:text-left">
                <span className="font-typewriter text-[11px] uppercase tracking-[0.26em] text-[#c9a45c]">
                  LOVE NOTES / 03
                </span>
                <h4 className="font-script text-4xl sm:text-5xl text-[#f3e6e0]">
                  {config.gallerySettings.chaosMoodboardTitle}
                </h4>
                <p className="font-serif-italic text-sm sm:text-base text-[#e8a7b5] mt-0.5">
                  “{refMsgC ? getQuoteDisplayText(refMsgC) : "if love had a moodboard, it would look like you."}”
                </p>
              </div>

              <button
                type="button"
                onClick={handleShuffleChaos}
                className="min-h-[40px] px-4 py-1.5 rounded-sm bg-[#24080e] border border-[#c9a45c]/70 text-[#e8dcc4] hover:bg-[#5c0f1e] font-typewriter text-xs flex items-center gap-1.5 cursor-pointer shadow-md transition-colors"
              >
                <Shuffle className="w-3.5 h-3.5 text-[#e8a7b5]" />
                <span>Shuffle Moodboard</span>
              </button>
            </div>

            {/* Responsive Editorial Moodboard: Main Polaroid + Overlapping Smaller Cards */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
              {/* Main Featured Polaroid */}
              <div className="md:col-span-5 relative">
                {(() => {
                  const mainEntry = chaosBasePhotos[chaosOrder[0]];
                  return (
                    <div className="relative">
                      <InteractivePolaroid
                        photo={mainEntry.photo}
                        rotation={-2}
                        index={0}
                        onOpen={(p) => {
                          setRevealedChaosNote(mainEntry.popNote);
                          onOpenPhoto(p);
                        }}
                        showSaveButton
                      />
                      {/* Crimson Wax Seal */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-3 -right-2 z-30 w-12 h-12 rounded-full bg-[#8b1a2b] border-2 border-[#5c0f1e] shadow-[0_6px_14px_rgba(0,0,0,0.55)] flex items-center justify-center text-[#e8a7b5] text-lg"
                      >
                        ♥
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Smaller Overlapping Scrapbook Cards */}
              <div className="md:col-span-7 grid grid-cols-2 gap-4 sm:gap-5">
                {chaosOrder.slice(1).map((idx, pos) => {
                  const entry = chaosBasePhotos[idx];
                  const tilts = [2.6, -2.8, -1.8, 3.1];
                  return (
                    <motion.div
                      key={entry.photo.id}
                      layout={effectiveMotionEnabled ? "position" : false}
                      transition={MOTION_SPRING.paper}
                      className="relative"
                    >
                      <InteractivePolaroid
                        photo={entry.photo}
                        rotation={tilts[pos % tilts.length]}
                        index={pos + 1}
                        compact
                        onOpen={(p) => {
                          setRevealedChaosNote(entry.popNote);
                          onOpenPhoto(p);
                        }}
                      />
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Playful Caption Bar / Stickers */}
            <div className="mt-6 pt-4 border-t border-[#c9a45c]/25 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                <span className="px-2.5 py-1 bg-[#e8dcc4] text-[#3b1219] font-handwriting text-base -rotate-2 shadow-xs">
                  my favourite chaos.
                </span>
                <span className="px-2.5 py-1 bg-[#8b1a2b] text-[#f3e6e0] font-typewriter text-[11px] rotate-1 border border-[#c9a45c]/60">
                  10/10 would adore again ♥
                </span>
              </div>

              {revealedChaosNote && (
                <p className="font-handwriting text-lg text-[#e8a7b5]">
                  ✦ {revealedChaosNote}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
