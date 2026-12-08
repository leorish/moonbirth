import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { BookOpen, ChevronLeft, ChevronRight, Feather, Image as ImageIcon } from "lucide-react";
import {
  ARTWORK_REFERENCE_CARDS,
  EditableQuote,
  getBirthdayShayariDateLabel,
  getQuoteDisplayText,
  resolvePhotoSrc,
} from "../config/loveNotesData";
import { useBirthdayConfig } from "../context/ConfigContext";
import { triggerGentleHaptic } from "../utils/audioEngine";
import { MOTION_EASE } from "../utils/motionSystem";

const DEVANAGARI_RE = /[\u0900-\u097F]/;

function getQuoteFontClass(quote: EditableQuote, text: string): string {
  if (quote.language === "hindi" || quote.fontStyle === "devanagari" || DEVANAGARI_RE.test(text)) {
    return "font-devanagari text-base sm:text-lg leading-loose";
  }
  switch (quote.fontStyle) {
    case "handwriting":
      return "font-handwriting text-2xl sm:text-3xl leading-snug";
    case "typewriter":
      return "font-typewriter text-sm sm:text-base leading-relaxed";
    case "italic":
      return "font-serif-italic text-base sm:text-lg leading-relaxed";
    default:
      return "font-serif-editorial text-sm sm:text-base leading-relaxed";
  }
}

export const QuotesCollectionSection: React.FC = () => {
  const { config, effectiveMotionEnabled } = useBirthdayConfig();
  const [selectedOrigIdx, setSelectedOrigIdx] = useState(0);
  const [showAllUnfinished, setShowAllUnfinished] = useState(false);
  const [artworkFailed, setArtworkFailed] = useState<Record<string, boolean>>({});

  const origQuotes = config.originalQuotes;
  const currentQuote = origQuotes[selectedOrigIdx % Math.max(1, origQuotes.length)];
  const currentText = currentQuote ? getQuoteDisplayText(currentQuote) : "";
  const dec9Label = currentQuote?.isBirthdayEvePoem ? getBirthdayShayariDateLabel() : null;

  const prevQuote = () => {
    triggerGentleHaptic(6);
    setSelectedOrigIdx((i) => (i - 1 + origQuotes.length) % origQuotes.length);
  };

  const nextQuote = () => {
    triggerGentleHaptic(6);
    setSelectedOrigIdx((i) => (i + 1) % origQuotes.length);
  };

  return (
    <div className="w-full max-w-5xl mx-auto mt-10 sm:mt-14 space-y-10 z-10">
      {/* 1. ALL 10 ORIGINAL QUOTES — VERBATIM & EDITABLE */}
      <section
        aria-label="Original romantic quotations"
        className="rounded-sm bg-[#23060d]/92 border border-[#c9a45c]/50 p-5 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.65)]"
      >
        <div className="text-center mb-5">
          <span className="inline-flex items-center gap-1.5 font-typewriter text-[11px] uppercase tracking-[0.24em] text-[#c9a45c]">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Original Poetry &amp; Notes (10 / 10)</span>
          </span>
          <h3 className="font-script text-4xl sm:text-5xl text-[#f3e6e0] mt-1">
            Words Kept Just For You
          </h3>
        </div>

        {/* Quote Number Selector Pills */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 mb-5">
          {origQuotes.map((q, idx) => (
            <button
              key={q.id}
              type="button"
              onClick={() => {
                triggerGentleHaptic(5);
                setSelectedOrigIdx(idx);
              }}
              className={`px-2.5 py-1.5 rounded-xs font-typewriter text-[11px] cursor-pointer transition-colors ${
                idx === selectedOrigIdx
                  ? "bg-[#8b1a2b] text-[#f3e6e0] border border-[#c9a45c]/75"
                  : "bg-[#380a14] text-[#e8dcc4]/80 hover:text-[#f3e6e0]"
              }`}
            >
              {q.numberLabel} · {q.title}
            </button>
          ))}
        </div>

        {/* Active Quotation Sheet */}
        {currentQuote && (
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuote.id}
              initial={effectiveMotionEnabled ? { opacity: 0, y: 10 } : { opacity: 1 }}
              animate={{ opacity: 1, y: 0 }}
              exit={effectiveMotionEnabled ? { opacity: 0, y: -8 } : { opacity: 0 }}
              transition={{ duration: 0.35, ease: MOTION_EASE.silk }}
              style={{ backgroundColor: currentQuote.paperColor || "#f4ead7" }}
              className="paper-surface max-w-2xl mx-auto p-6 sm:p-8 border border-[#b89f76] shadow-lg"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#8b1a2b]/20 pb-2.5 mb-4">
                <span className="font-typewriter text-xs uppercase tracking-widest text-[#8b1a2b]">
                  Quote {currentQuote.numberLabel} — {currentQuote.title}
                </span>
                <span className="font-typewriter text-[10px] uppercase tracking-wider px-2 py-0.5 bg-[#e6d5b5] text-[#5c0f1e] rounded-xs">
                  {currentQuote.language}
                </span>
              </div>

              {dec9Label && (
                <div className="mb-4 px-3 py-1.5 rounded-xs bg-[#8b1a2b]/10 border border-[#8b1a2b]/30 font-typewriter text-xs text-[#5c0f1e] text-center">
                  {dec9Label}
                </div>
              )}

              <p
                className={`text-[#3b1219] whitespace-pre-line ${getQuoteFontClass(
                  currentQuote,
                  currentText
                )} ${
                  currentQuote.alignment === "left"
                    ? "text-left"
                    : currentQuote.alignment === "right"
                    ? "text-right"
                    : "text-center"
                }`}
              >
                {currentText}
              </p>

              <div className="mt-5 pt-3 border-t border-[#8b1a2b]/15 flex items-center justify-between">
                <button
                  type="button"
                  onClick={prevQuote}
                  className="inline-flex items-center gap-1 font-typewriter text-xs text-[#5c0f1e] hover:text-[#8b1a2b] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>
                <span className="font-handwriting text-lg text-[#8b1a2b]">♥</span>
                <button
                  type="button"
                  onClick={nextQuote}
                  className="inline-flex items-center gap-1 font-typewriter text-xs text-[#5c0f1e] hover:text-[#8b1a2b] cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        )}
      </section>

      {/* 2. THE THINGS I NEVER FINISH SAYING (12 New Original Quotes) */}
      {config.gallerySettings.showUnfinishedQuotes && (
        <section
          aria-label="The Things I Never Finish Saying"
          className="rounded-sm bg-[#21060c]/92 border border-[#c9a45c]/45 p-5 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.65)]"
        >
          <div className="text-center mb-6">
            <span className="inline-flex items-center gap-1.5 font-typewriter text-[11px] uppercase tracking-[0.24em] text-[#c9a45c]">
              <Feather className="w-3.5 h-3.5" />
              <span>Twelve Quiet Lines</span>
            </span>
            <h3 className="font-serif-editorial text-2xl sm:text-3xl tracking-[0.05em] text-[#f3e6e0] mt-1">
              {config.gallerySettings.unfinishedSayingsTitle}
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(showAllUnfinished
              ? config.unfinishedSayings
              : config.unfinishedSayings.slice(0, 6)
            ).map((q) => {
              const txt = getQuoteDisplayText(q);
              return (
                <div
                  key={q.id}
                  style={{ backgroundColor: q.paperColor || "#f4ead7" }}
                  className="paper-surface p-4 sm:p-5 border border-[#b89f76] shadow-md flex flex-col justify-between"
                >
                  <span className="font-typewriter text-[10px] tracking-[0.2em] text-[#8b1a2b]/80 mb-2">
                    {q.numberLabel}
                  </span>
                  <p className="font-serif-italic text-sm sm:text-base text-[#3b1219] leading-relaxed">
                    “{txt}”
                  </p>
                </div>
              );
            })}
          </div>

          {config.unfinishedSayings.length > 6 && (
            <div className="mt-5 text-center">
              <button
                type="button"
                onClick={() => setShowAllUnfinished((v) => !v)}
                className="min-h-[40px] px-5 py-1.5 rounded-sm bg-[#5c0f1e] hover:bg-[#8b1a2b] border border-[#c9a45c]/65 text-[#f3e6e0] font-typewriter text-xs cursor-pointer transition-colors"
              >
                {showAllUnfinished
                  ? "Show Fewer Lines"
                  : `Read All ${config.unfinishedSayings.length} Lines ♥`}
              </button>
            </div>
          )}
        </section>
      )}

      {/* 3. PRE-COMPOSED ARTWORK KEEPSAKES (Kept separate from personal photo gallery) */}
      {config.gallerySettings.showArtworkReferences && (
        <section
          aria-label="Pre-composed scrapbook artwork keepsakes"
          className="rounded-sm bg-[#1b050a]/90 border border-[#c9a45c]/35 p-5 sm:p-7"
        >
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 mb-5">
            <div>
              <span className="inline-flex items-center gap-1.5 font-typewriter text-[10px] uppercase tracking-[0.22em] text-[#c9a45c]">
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Complete Collage &amp; Editorial Artwork Pages</span>
              </span>
              <h4 className="font-script text-3xl text-[#f3e6e0]">
                Handcrafted Scrapbook Sheets
              </h4>
            </div>
            <p className="font-typewriter text-[11px] text-[#e8dcc4]/70 max-w-xs text-center sm:text-right">
              Pre-composed collage pages kept whole &amp; separate from individual Polaroids
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {ARTWORK_REFERENCE_CARDS.filter((a) => a.role === "collage").map((art) => (
              <div
                key={art.id}
                className="paper-surface p-2.5 border border-[#b89f76] shadow-md flex flex-col"
              >
                <div className="relative aspect-[3/4] bg-[#24080e] overflow-hidden border border-[#3b1219]/15 flex items-center justify-center">
                  {!artworkFailed[art.id] ? (
                    <img
                      src={resolvePhotoSrc(art.src)}
                      alt={art.title}
                      loading="lazy"
                      decoding="async"
                      onError={() =>
                        setArtworkFailed((prev) => ({ ...prev, [art.id]: true }))
                      }
                      className="w-full h-full object-contain bg-[#160408]"
                    />
                  ) : (
                    <div className="p-4 text-center">
                      <span className="font-typewriter text-xs text-[#e8a7b5] block">
                        {art.title}
                      </span>
                      <span className="font-typewriter text-[10px] text-[#e8dcc4]/60 block mt-1 break-all">
                        public/photos/{art.filename}
                      </span>
                    </div>
                  )}
                </div>
                <p className="font-handwriting text-lg text-[#3b1219] text-center mt-2">
                  {art.title}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
