import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Download,
  Flame,
  Music,
  RotateCcw,
  Sparkles,
  Check,
  AlertCircle,
} from "lucide-react";
import { getQuoteDisplayText } from "../../config/loveNotesData";
import { useBirthdayConfig } from "../../context/ConfigContext";
import { useFlowerCompanion } from "../../context/FlowerCompanionProvider";
import { audioEngine, triggerGentleHaptic } from "../../utils/audioEngine";
import { exportGiftCardPng, exportWishReplyText } from "../../utils/canvasExports";
import { MOTION_EASE, MOTION_SPRING } from "../../utils/motionSystem";
import { MagicalBloomingBranch } from "../MagicalBloomingBranch";
import { BackgroundLayer, PaperButton } from "../ScrapbookPrimitives";
import {
  Cake16CandlesSvg,
  PinkPeonySvg,
  PrachiStickerSvg,
  RedLilySvg,
} from "../SvgIllustrations";

interface Screen10Props {
  onBack: () => void;
  onVideoPlayChange: (playing: boolean) => void;
  onReplay: (options: { resetKeepsakes: boolean; resetIntro?: boolean }) => void;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        element: HTMLElement | string,
        options: {
          videoId: string;
          playerVars?: Record<string, number | string>;
          events?: {
            onStateChange?: (event: { data: number }) => void;
            onError?: () => void;
          };
        }
      ) => { destroy: () => void };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

export const Screen10Finale: React.FC<Screen10Props> = ({
  onBack,
  onVideoPlayChange,
  onReplay,
}) => {
  const {
    config,
    markFinaleCompleted,
    effectiveMotionEnabled,
    animationIntensity,
  } = useBirthdayConfig();
  const { triggerFlowerReaction, setPausedForMedia } = useFlowerCompanion();
  const isGentle = animationIntensity === "gentle";

  const [noteOpen, setNoteOpen] = useState(false);
  const [showFinale, setShowFinale] = useState(false);

  // Cake 16-Candles State
  const [cakeModalOpen, setCakeModalOpen] = useState(false);
  const [candlesLit, setCandlesLit] = useState(true);
  const [lightsDimmed, setLightsDimmed] = useState(false);
  const dimTimerRef = useRef<number | null>(null);

  // YouTube Error Fallback State
  const [ytError, setYtError] = useState(false);
  const playerContainerRef = useRef<HTMLDivElement | null>(null);
  const playerInstanceRef = useRef<{ destroy: () => void } | null>(null);

  // Wish Reply & Download Card State
  const [wishReply, setWishReply] = useState("");
  const [cardStatus, setCardStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [replayMenuOpen, setReplayMenuOpen] = useState(false);

  useEffect(() => {
    return () => {
      if (dimTimerRef.current !== null) {
        window.clearTimeout(dimTimerRef.current);
      }
    };
  }, []);

  const hasValidYoutube =
    Boolean(config.youtubeId) &&
    config.youtubeId.trim() !== "" &&
    !config.youtubeId.startsWith("PASTE_");

  useEffect(() => {
    if (!hasValidYoutube) return;
    setYtError(false);

    const initPlayer = () => {
      if (!playerContainerRef.current || !window.YT?.Player) return;
      playerInstanceRef.current = new window.YT.Player(playerContainerRef.current, {
        videoId: config.youtubeId,
        playerVars: { rel: 0, modestbranding: 1 },
        events: {
          onStateChange: (event) => {
            if (event.data === 1) {
              onVideoPlayChange(true);
              setPausedForMedia(true);
            } else if (event.data === 2 || event.data === 0) {
              onVideoPlayChange(false);
              setPausedForMedia(false);
            }
          },
          onError: () => {
            setYtError(true);
            onVideoPlayChange(false);
            setPausedForMedia(false);
          },
        },
      });
    };

    if (window.YT?.Player) {
      initPlayer();
    } else {
      window.onYouTubeIframeAPIReady = initPlayer;
      if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        const script = document.createElement("script");
        script.src = "https://www.youtube.com/iframe_api";
        script.onerror = () => setYtError(true);
        document.body.appendChild(script);
      }
    }

    return () => {
      onVideoPlayChange(false);
      setPausedForMedia(false);
      playerInstanceRef.current?.destroy();
      playerInstanceRef.current = null;
    };
  }, [hasValidYoutube, config.youtubeId, onVideoPlayChange, setPausedForMedia]);

  const handleBlowCandles = () => {
    if (!candlesLit) return;
    triggerGentleHaptic(24);
    audioEngine.playSoftChime();
    setCandlesLit(false);
    setLightsDimmed(true);
    triggerFlowerReaction("CANDLES_BLOWN", { force: true });
    if (dimTimerRef.current !== null) {
      window.clearTimeout(dimTimerRef.current);
    }
    dimTimerRef.current = window.setTimeout(() => {
      dimTimerRef.current = null;
      setLightsDimmed(false);
    }, 1100);
  };

  const handleOpenFinaleOverlay = () => {
    triggerGentleHaptic(20);
    audioEngine.playBloomSound();
    markFinaleCompleted();
    setShowFinale(true);
    triggerFlowerReaction("FINALE_STARTED", { force: true });
  };

  const handleDownloadCard = async () => {
    triggerGentleHaptic(12);
    const res = await exportGiftCardPng(config, wishReply);
    if (res.ok) {
      setCardStatus({ ok: true, msg: "Birthday card saved as PNG!" });
    } else {
      setCardStatus({ ok: false, msg: res.error || "Unable to download card." });
    }
  };

  return (
    <BackgroundLayer theme="damask" withSkirting>
      <div className="pointer-events-none absolute top-14 left-2 sm:left-8 animate-sway opacity-85">
        <RedLilySvg className="w-20 h-20 sm:w-28 sm:h-28" />
      </div>

      {/* Title */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-5 z-10"
      >
        <h2 className="font-script text-4xl sm:text-5xl text-[#f3e6e0] drop-shadow">
          Song That Reminds Me Of You
        </h2>
        <p className="font-serif-italic text-sm sm:text-base text-[#e8a7b5] mt-1 max-w-lg mx-auto">
          {config.songNote}
        </p>
      </motion.div>

      {/* Main Content */}
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-end z-10 pb-8">
        {/* Framed YouTube Player */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55 }}
          className="lg:col-span-7 bg-[#24090e] p-3 sm:p-4 rounded-xl border-2 border-[#c9a45c]/75 shadow-[0_24px_55px_rgba(0,0,0,0.75)]"
        >
          <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-[#120508] border border-[#e8dcc4]/20">
            {hasValidYoutube && !ytError ? (
              <div ref={playerContainerRef} className="w-full h-full" />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#3b0c17] via-[#1c070b] to-[#120508]">
                <Music className="w-11 h-11 text-[#c9a45c] mb-3 animate-float" />
                <p className="font-script text-3xl text-[#f3e6e0] mb-1">
                  {ytError ? "Video Unavailable" : "Our Birthday Song"}
                </p>
                <p className="font-typewriter text-xs sm:text-sm text-[#e8a7b5] max-w-sm">
                  {ytError
                    ? "The configured YouTube video could not be loaded right now."
                    : "Paste your YouTube video ID in CONFIG.youtubeId (or use the Customizer at top-right) to play our song here."}
                </p>
              </div>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={onBack}
              className="min-h-[40px] px-3 font-typewriter text-xs text-[#e8dcc4] hover:text-[#e8a7b5] cursor-pointer"
            >
              ← Back to Photo Booth
            </button>

            {config.enableCake && (
              <button
                type="button"
                onClick={() => {
                  setCakeModalOpen((o) => {
                    const next = !o;
                    if (next) triggerFlowerReaction("BIRTHDAY_CAKE_OPENED");
                    return next;
                  });
                }}
                className="min-h-[40px] px-3.5 py-1.5 rounded-sm bg-[#8b1a2b] border border-[#c9a45c]/70 text-[#f3e6e0] font-typewriter text-xs flex items-center gap-1.5 cursor-pointer hover:bg-[#a11f34]"
              >
                <Flame className="w-3.5 h-3.5 text-[#c9a45c]" />
                <span>{cakeModalOpen ? "Hide 18-Candle Cake" : "18-Candle Cake 🎂"}</span>
              </button>
            )}
          </div>
        </motion.div>

        {/* Right Side: Optional 16-Candle Cake OR Red Final Envelope */}
        <div className="lg:col-span-5 flex flex-col items-center lg:items-end justify-end gap-4">
          {cakeModalOpen && config.enableCake && (
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`w-full p-4 rounded-xl border-2 border-[#c9a45c] text-center transition-colors duration-700 ${
                lightsDimmed ? "bg-[#0a0204]" : "bg-[#24080e]/92"
              }`}
            >
              <p className="font-script text-3xl text-[#f3e6e0]">
                Make a wish, {config.girlName} 🤍
              </p>
              <div className="flex justify-center my-1 relative">
                <Cake16CandlesSvg
                  className="w-60 h-52 sm:w-64 sm:h-56"
                  candlesLit={candlesLit}
                  reducedMotion={!effectiveMotionEnabled}
                />
                {!candlesLit && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="pointer-events-none absolute inset-0 flex items-center justify-center"
                  >
                    <span className="font-handwriting text-2xl text-[#c9a45c] bg-[#120508]/75 px-3 py-1 rounded-full">
                      ✨ Wish Made! ✨
                    </span>
                  </motion.div>
                )}
              </div>

              {candlesLit ? (
                <PaperButton onClick={handleBlowCandles} variant="gold" className="mx-auto text-xs">
                  <Sparkles className="w-4 h-4" />
                  <span>Blow the Candles</span>
                </PaperButton>
              ) : (
                <button
                  type="button"
                  onClick={() => setCandlesLit(true)}
                  className="min-h-[38px] px-3 font-typewriter text-xs text-[#e8a7b5] underline cursor-pointer"
                >
                  Relight 18 candles
                </button>
              )}
            </motion.div>
          )}

          {/* Lower-right Red Envelope */}
          <AnimatePresence mode="wait">
            {!noteOpen ? (
              <motion.button
                key="red-envelope"
                type="button"
                onClick={() => {
                  triggerGentleHaptic(14);
                  audioEngine.playSoftChime();
                  setNoteOpen(true);
                }}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.92 }}
                whileHover={{ scale: 1.05, rotate: -2 }}
                whileTap={{ scale: 0.96 }}
                aria-label="Open final birthday wish envelope"
                className="relative w-64 h-40 bg-[#8b1a2b] border-2 border-[#c9a45c] rounded-sm shadow-[0_18px_36px_rgba(0,0,0,0.65)] cursor-pointer overflow-hidden group"
              >
                <svg viewBox="0 0 240 160" className="w-full h-full" aria-hidden="true">
                  <path d="M0 0 L120 90 L240 0 Z" fill="#a11f34" stroke="#c9a45c" strokeWidth="1.5" />
                  <path d="M0 160 L120 75 L240 160 Z" fill="#741322" stroke="#c9a45c" strokeWidth="1.2" />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center pt-5">
                  <span className="px-3 py-1 bg-[#e8dcc4] text-[#5c0f1e] font-handwriting text-lg rounded-xs shadow -rotate-2">
                    Open Final Wish ♥
                  </span>
                </div>
              </motion.button>
            ) : (
              <motion.div
                key="opened-wish"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                className="paper-surface w-full p-5 rounded-sm border-2 border-[#c9a45c] shadow-[0_22px_45px_rgba(0,0,0,0.75)] rotate-1"
              >
                <p className="font-handwriting text-xl leading-snug text-[#3b1219]">
                  {config.finalWish}
                </p>
                <p className="font-handwriting text-lg text-[#8b1a2b] text-right mt-2">
                  — {config.yourName}
                </p>
                <div className="mt-4 flex justify-center">
                  <PaperButton
                    onClick={handleOpenFinaleOverlay}
                    variant="crimson"
                    className="w-full text-sm"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Open Final Celebration 🎂</span>
                  </PaperButton>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Full-Screen Confetti + Falling Petals Finale Overlay */}
      <AnimatePresence>
        {showFinale && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="16th Birthday Finale Celebration"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: effectiveMotionEnabled ? 0.32 : 0.14, ease: MOTION_EASE.silk }}
            className="fixed inset-0 z-50 bg-[#120508]/95 backdrop-blur-sm flex flex-col items-center justify-center p-5 sm:p-8 overflow-y-auto"
          >
            {/* Controlled Confetti & Petals (scaled down for gentle intensity) */}
            {effectiveMotionEnabled && (
              <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
                {Array.from({ length: isGentle ? 14 : 26 }).map((_, i) => {
                  const left = `${(i * (isGentle ? 41 : 23)) % 100}%`;
                  const delay = (i % 7) * 0.35;
                  const duration = (isGentle ? 4.4 : 3.6) + (i % 5) * 0.65;
                  const colors = ["#e8a7b5", "#c9a45c", "#f3e6e0", "#b4263d"];
                  const swayX = isGentle ? 14 : 24;
                  return (
                    <motion.span
                      key={i}
                      initial={{ y: -40, opacity: isGentle ? 0.65 : 0.9, rotate: 0 }}
                      animate={{
                        y: ["0vh", "108vh"],
                        x: [0, i % 2 === 0 ? swayX : -swayX, 0],
                        rotate: [0, 360],
                      }}
                      transition={{
                        duration,
                        delay,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                      style={{
                        left,
                        backgroundColor: colors[i % colors.length],
                      }}
                      className={`absolute top-0 ${
                        i % 3 === 0 ? "w-2.5 h-2.5 rounded-full" : "w-2 h-3.5 rounded-xs"
                      }`}
                    />
                  );
                })}
              </div>
            )}

            <div className="pointer-events-none hidden sm:block absolute bottom-4 left-4 animate-sway opacity-80">
              <PinkPeonySvg className="w-28 h-28" />
            </div>
            <div className="pointer-events-none hidden sm:block absolute top-12 right-4 animate-sway opacity-80">
              <RedLilySvg className="w-28 h-28" />
            </div>

            <motion.div
              initial={effectiveMotionEnabled ? { scale: 0.92, y: 16 } : { opacity: 0.8 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              transition={MOTION_SPRING.paper}
              className="relative z-10 w-full max-w-xl flex flex-col items-center text-center my-auto"
            >
              <PrachiStickerSvg className="w-16 h-16 mb-2 drop-shadow-xl" />

              {/* Returning Signature Fully-Bloomed Cherry-Blossom Branch */}
              <div className="w-full max-w-[290px] sm:max-w-[330px] my-1">
                <MagicalBloomingBranch
                  openedBudIds={Array.from({ length: 16 }, (_, i) => i)}
                  forceAllBloomed={true}
                  reducedMotion={!effectiveMotionEnabled}
                  gentleMotion={isGentle}
                  className="w-full"
                />
              </div>

              {/* Final Flower Companion Dialogue */}
              <div className="mb-3 px-4 py-2.5 rounded-xl bg-[#24080e]/90 border border-[#c9a45c]/60 max-w-md shadow-lg">
                <p className="font-handwriting text-xl sm:text-2xl text-[#e8dcc4] leading-snug">
                  &ldquo;I was waiting for you... and now look how beautiful everything has become. Some people just make everything bloom.&rdquo;
                </p>
              </div>

              <h2 className="font-script text-4xl sm:text-6xl text-[#f3e6e0] drop-shadow-[0_4px_20px_rgba(232,167,181,0.45)] mb-1">
                Happy 16th Birthday, {config.girlName}. 🤍
              </h2>

              <p className="font-script text-3xl sm:text-4xl text-[#e8a7b5] mb-1">
                I love you
              </p>

              <p className="font-handwriting text-2xl text-[#e8dcc4]/90 mb-4">
                Made with love, by {config.yourName}
              </p>

              {/* Optional Wish Reply + Keep This Forever Download Card */}
              <div className="w-full paper-surface p-4 sm:p-5 rounded-sm border-2 border-[#c9a45c] text-left mb-5 shadow-2xl">
                <label className="block">
                  <span className="font-typewriter text-xs text-[#5c0f1e] font-bold">
                    Leave a little wish for the future... (optional, stays private on your device)
                  </span>
                  <textarea
                    rows={2}
                    value={wishReply}
                    onChange={(e) => setWishReply(e.target.value)}
                    placeholder="Write a birthday wish to save on your keepsake card..."
                    className="mt-1.5 w-full px-3 py-2 bg-[#fffaf0] border border-[#b89f76] rounded-sm font-handwriting text-xl text-[#3b1219]"
                  />
                </label>

                <div className="mt-3 flex flex-wrap items-center gap-2.5">
                  {config.enableDownloadableCard && (
                    <PaperButton onClick={handleDownloadCard} variant="crimson" className="text-xs px-4">
                      <Download className="w-4 h-4" />
                      <span>Keep This Forever (Card PNG)</span>
                    </PaperButton>
                  )}

                  {wishReply.trim() && (
                    <PaperButton
                      onClick={() => exportWishReplyText(wishReply, config.girlName)}
                      variant="cream"
                      className="text-xs px-4"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Save Wish (.txt)</span>
                    </PaperButton>
                  )}
                </div>

                {cardStatus && (
                  <p
                    className={`mt-2 font-typewriter text-xs flex items-center gap-1.5 ${
                      cardStatus.ok ? "text-[#2b4532]" : "text-[#8b1a2b]"
                    }`}
                  >
                    {cardStatus.ok ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <AlertCircle className="w-3.5 h-3.5" />
                    )}
                    <span>{cardStatus.msg}</span>
                  </p>
                )}
              </div>

              {/* Optional Final Handwritten Quotation Card */}
              <div className="my-5 max-w-lg mx-auto paper-surface px-5 py-4 border border-[#c9a45c] shadow-lg text-center -rotate-1">
                <p className="font-serif-italic text-base sm:text-lg text-[#4d0d18] leading-relaxed">
                  “{getQuoteDisplayText(
                    config.originalQuotes.find((q) => q.id === "orig-10") || {
                      originalText:
                        "Because the magic can never leave you if the magic is you.",
                    }
                  )}”
                </p>
                <p className="font-handwriting text-xl text-[#8b1a2b] mt-1.5">
                  {getQuoteDisplayText(
                    config.unfinishedSayings.find((q) => q.id === "unfin-9") || {
                      originalText:
                        "Solah saal ki is khoobsurat kahaani mein, aane wala har panna tumhare liye nayi khushiyaan laaye.",
                    }
                  )}
                </p>
              </div>

              {/* Relive Our Little Story (Safe Replay Options) */}
              {!replayMenuOpen ? (
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <PaperButton
                    onClick={() => setReplayMenuOpen(true)}
                    variant="cream"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Relive Our Little Story</span>
                  </PaperButton>
                  <button
                    type="button"
                    onClick={() => setShowFinale(false)}
                    className="min-h-[44px] px-4 font-typewriter text-xs text-[#e8dcc4] hover:text-[#e8a7b5] underline cursor-pointer"
                  >
                    Back to Finale Page
                  </button>
                </div>
              ) : (
                <div className="p-4 rounded-sm bg-[#24080e]/95 border border-[#c9a45c] flex flex-col items-center gap-2.5">
                  <p className="font-typewriter text-xs text-[#e8dcc4]">
                    How would you like to replay?
                  </p>
                  <div className="flex flex-wrap justify-center gap-2.5">
                    <PaperButton
                      onClick={() => {
                        setShowFinale(false);
                        setReplayMenuOpen(false);
                        onReplay({ resetKeepsakes: false });
                      }}
                      variant="cream"
                      className="text-xs px-4"
                    >
                      Keep Keepsakes Unlocked
                    </PaperButton>
                    <PaperButton
                      onClick={() => {
                        setShowFinale(false);
                        setReplayMenuOpen(false);
                        setCandlesLit(true);
                        setNoteOpen(false);
                        onReplay({ resetKeepsakes: true });
                      }}
                      variant="crimson"
                      className="text-xs px-4"
                    >
                      Reset Everything Fresh
                    </PaperButton>
                    <PaperButton
                      onClick={() => {
                        setShowFinale(false);
                        setReplayMenuOpen(false);
                        setCandlesLit(true);
                        setNoteOpen(false);
                        onReplay({ resetKeepsakes: false, resetIntro: true });
                      }}
                      variant="gold"
                      className="text-xs px-4"
                    >
                      Replay Flower Intro 🌸
                    </PaperButton>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </BackgroundLayer>
  );
};
