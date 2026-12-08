import React, { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { RotateCcw, Sparkles } from "lucide-react";
import { getQuoteDisplayText } from "../../config/loveNotesData";
import { useBirthdayConfig } from "../../context/ConfigContext";
import { useFlowerCompanion } from "../../context/FlowerCompanionProvider";
import { audioEngine, triggerGentleHaptic } from "../../utils/audioEngine";
import { MOTION_EASE, MOTION_SPRING } from "../../utils/motionSystem";
import { AccessibleModal } from "../AccessibleModal";
import { InteractiveButterfly } from "../ExtrasWidgets";
import { BackgroundLayer, PaperButton } from "../ScrapbookPrimitives";
import { PinkPeonySvg, RoseBouquetHandsSvg } from "../SvgIllustrations";

interface Screen8Props {
  onBack: () => void;
  onNext: () => void;
}

const PICKABLE_FLOWERS = [
  { id: "blush-rose", label: "Blush Rose", color: "#f5ced7" },
  { id: "crimson-lily", label: "Crimson Lily", color: "#8b1a2b" },
  { id: "gold-peony", label: "Gold Peony", color: "#c9a45c" },
  { id: "babys-breath", label: "Baby's Breath", color: "#ffffff" },
  { id: "lavender-sprig", label: "Lavender", color: "#b18dc7" },
];

export const Screen8Bouquet: React.FC<Screen8Props> = ({ onBack, onNext }) => {
  const { config, markSecretUnlocked, effectiveMotionEnabled, animationIntensity } = useBirthdayConfig();
  const { triggerFlowerReaction } = useFlowerCompanion();
  const [wiggledIdx, setWiggledIdx] = useState<number | null>(null);
  const [poppedHeartIdx, setPoppedHeartIdx] = useState<number | null>(null);
  const [addedFlowers, setAddedFlowers] = useState<string[]>([]);
  const [ribbonModalOpen, setRibbonModalOpen] = useState(false);

  // Scratch Card State
  const scratchCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const scratchMoveCountRef = useRef(0);
  const wiggleTimerRef = useRef<number | null>(null);
  const [scratchRevealed, setScratchRevealed] = useState(false);
  const isGentle = animationIntensity === "gentle";

  const messages = config.bouquetMessages.slice(0, 8);
  const leftBubbles = messages.slice(0, 4);
  const rightBubbles = messages.slice(4, 8);

  useEffect(() => {
    return () => {
      if (wiggleTimerRef.current !== null) {
        window.clearTimeout(wiggleTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!config.enableScratchCard || scratchRevealed) return;
    const canvas = scratchCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    ctx.globalCompositeOperation = "source-over";
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, "#d8b46e");
    grad.addColorStop(0.5, "#c9a45c");
    grad.addColorStop(1, "#9c7934");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#3b1219";
    ctx.font = "bold 13px Courier New, monospace";
    ctx.textAlign = "center";
    ctx.fillText("♥ SCRATCH GOLDEN HEART ♥", canvas.width / 2, canvas.height / 2 + 5);
  }, [config.enableScratchCard, scratchRevealed]);

  const scratchAt = (clientX: number, clientY: number, forceCheck = false) => {
    const canvas = scratchCanvasRef.current;
    if (!canvas || scratchRevealed) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 18, 0, Math.PI * 2);
    ctx.fill();

    // Throttle expensive getImageData readback to every 6th stroke sample (or pointer up)
    scratchMoveCountRef.current += 1;
    if (!forceCheck && scratchMoveCountRef.current % 6 !== 0) return;

    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let transparentCount = 0;
    for (let i = 3; i < pixels.length; i += 24) {
      if (pixels[i] === 0) transparentCount++;
    }
    const sampledTotal = pixels.length / 24;
    if (transparentCount / sampledTotal > 0.42) {
      triggerGentleHaptic(14);
      audioEngine.playSoftChime();
      setScratchRevealed(true);
      triggerFlowerReaction("SCRATCH_CARD_REVEALED", { force: true });
    }
  };

  const handleBubbleTap = (idx: number) => {
    triggerGentleHaptic(8);
    setWiggledIdx(idx);
    setPoppedHeartIdx(idx);
    if (wiggleTimerRef.current !== null) {
      window.clearTimeout(wiggleTimerRef.current);
    }
    wiggleTimerRef.current = window.setTimeout(() => {
      wiggleTimerRef.current = null;
      setWiggledIdx((curr) => (curr === idx ? null : curr));
    }, 550);
  };

  const toggleFlower = (id: string) => {
    triggerGentleHaptic(8);
    audioEngine.playBloomSound();
    setAddedFlowers((prev) => {
      const next = prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id];
      if (!prev.includes(id)) {
        triggerFlowerReaction("BOUQUET_COMPLETED");
      }
      return next;
    });
  };

  const renderBubble = (msg: string, globalIdx: number, side: "left" | "right") => {
    const isWiggling = wiggledIdx === globalIdx;
    const restRot = side === "left" ? -1.5 : 1.5;
    return (
      <motion.button
        key={globalIdx}
        type="button"
        onClick={() => handleBubbleTap(globalIdx)}
        initial={effectiveMotionEnabled ? { opacity: 0, scale: 0.72, y: 12, rotate: restRot } : { opacity: 1, rotate: restRot }}
        animate={{
          opacity: 1,
          scale: isWiggling ? [1, 1.07, 0.97, 1.02, 1] : 1,
          rotate: isWiggling ? [restRot, restRot - 3.5, restRot + 3.5, restRot] : restRot,
          y: 0,
        }}
        transition={
          isWiggling
            ? { duration: 0.46, ease: MOTION_EASE.silk }
            : {
                delay: effectiveMotionEnabled ? 0.08 + globalIdx * (isGentle ? 0.045 : 0.07) : 0,
                ...MOTION_SPRING.tactile,
              }
        }
        whileHover={effectiveMotionEnabled ? { scale: 1.035 } : undefined}
        whileTap={{ scale: 0.955 }}
        className="relative bg-[#fffdf9] text-[#3b1219] px-4 py-2.5 rounded-2xl shadow-[0_10px_22px_rgba(0,0,0,0.42)] border border-[#e8a7b5] font-handwriting text-lg sm:text-xl leading-snug cursor-pointer text-center min-h-[44px]"
      >
        <span>{msg}</span>

        <span
          aria-hidden="true"
          className={`hidden lg:block absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-[#fffdf9] rotate-45 border-[#e8a7b5] ${
            side === "left"
              ? "-right-1.5 border-t border-r"
              : "-left-1.5 border-b border-l"
          }`}
        />

        {poppedHeartIdx === globalIdx && (
          <motion.span
            key={`heart-${globalIdx}-${wiggledIdx}`}
            initial={{ opacity: 1, y: 0, scale: 0.6 }}
            animate={{ opacity: 0, y: -26, scale: 1.2 }}
            transition={{ duration: 0.65, ease: MOTION_EASE.silk }}
            className="pointer-events-none absolute -top-3 right-3 text-[#8b1a2b] text-base"
          >
            ♥
          </motion.span>
        )}
      </motion.button>
    );
  };

  return (
    <BackgroundLayer theme="velvet">
      <div className="pointer-events-none absolute top-14 left-1 sm:left-6 animate-sway opacity-90">
        <PinkPeonySvg className="w-24 h-24 sm:w-32 sm:h-32" />
      </div>
      <div className="pointer-events-none absolute top-14 right-1 sm:right-6 animate-sway opacity-90 scale-x-[-1]">
        <PinkPeonySvg className="w-24 h-24 sm:w-32 sm:h-32" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-4 sm:mb-6 z-10"
      >
        <h2 className="font-script text-4xl sm:text-5xl text-[#f3e6e0] drop-shadow">
          Flowers For You, My Sweetheart
        </h2>
        <p className="font-serif-italic text-xs sm:text-sm text-[#e8a7b5] mt-1">
          Tap each note, customize your bouquet, &amp; scratch the secret heart below
        </p>
      </motion.div>

      {/* Center Layout */}
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-5 items-center z-10">
        <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-3 order-2 lg:order-1">
          {leftBubbles.map((msg, i) => renderBubble(msg, i, "left"))}
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          className="lg:col-span-4 flex flex-col items-center order-1 lg:order-2 relative"
        >
          <div className="relative">
            <InteractiveButterfly />
            <div className="animate-float relative">
              <RoseBouquetHandsSvg
                className="w-56 h-64 sm:w-64 sm:h-72 drop-shadow-[0_20px_40px_rgba(0,0,0,0.65)]"
                extraFlowers={addedFlowers}
              />
            </div>

            {/* Secret Ribbon Easter Egg near bouquet stem */}
            <button
              type="button"
              onClick={() => {
                triggerGentleHaptic(10);
                audioEngine.playSparkleSound();
                setRibbonModalOpen(true);
                markSecretUnlocked("bouquetRibbon");
                triggerFlowerReaction("SECRET_FOUND", {
                  text: config.flowerSecrets.hiddenDiscoveredIntro,
                  mood: "surprised",
                  force: true,
                });
              }}
              aria-label="Tiny bouquet ribbon tag"
              title="🎀"
              className="absolute bottom-7 left-1/2 -translate-x-1/2 min-w-[36px] min-h-[36px] rounded-full bg-[#8b1a2b]/90 text-[#e8dcc4] border border-[#c9a45c] text-xs shadow-md flex items-center justify-center hover:scale-110 transition-transform cursor-pointer"
            >
              🎀
            </button>
          </div>

          {/* Interactive Pick a Flower (Build Your Bouquet) */}
          <div className="mt-3 p-3 rounded-xl bg-[#24080e]/80 border border-[#c9a45c]/45 text-center w-full max-w-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="font-typewriter text-[11px] text-[#e8dcc4]">
                Pick a Flower ({addedFlowers.length}/5)
              </span>
              {addedFlowers.length > 0 && (
                <button
                  type="button"
                  onClick={() => setAddedFlowers([])}
                  className="text-[11px] font-typewriter text-[#e8a7b5] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {PICKABLE_FLOWERS.map((fl) => {
                const selected = addedFlowers.includes(fl.id);
                return (
                  <button
                    key={fl.id}
                    type="button"
                    onClick={() => toggleFlower(fl.id)}
                    aria-pressed={selected}
                    className={`min-h-[34px] px-2.5 py-1 rounded-full text-[11px] font-typewriter border transition-all cursor-pointer flex items-center gap-1.5 ${
                      selected
                        ? "bg-[#8b1a2b] text-[#f3e6e0] border-[#c9a45c]"
                        : "bg-[#120508]/75 text-[#e8dcc4] border-[#c9a45c]/30 hover:border-[#e8a7b5]"
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full inline-block border border-black/20"
                      style={{ backgroundColor: fl.color }}
                    />
                    <span>{fl.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>

        <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-3 order-3">
          {rightBubbles.map((msg, i) => renderBubble(msg, i + 4, "right"))}
        </div>
      </div>

      {/* Golden Heart Scratch-to-Reveal Card */}
      {config.enableScratchCard && (
        <div className="mt-6 w-full max-w-sm z-10 text-center">
          <div className="relative paper-surface p-4 rounded-xl border-2 border-[#c9a45c] shadow-xl overflow-hidden min-h-[86px] flex flex-col items-center justify-center">
            <p className="font-handwriting text-xl text-[#5c0f1e] leading-snug px-2">
              {config.scratchCardMessage}
            </p>

            {!scratchRevealed && (
              <canvas
                ref={scratchCanvasRef}
                width={340}
                height={88}
                onPointerDown={(e) => {
                  isDrawingRef.current = true;
                  scratchAt(e.clientX, e.clientY);
                }}
                onPointerMove={(e) => {
                  if (isDrawingRef.current) scratchAt(e.clientX, e.clientY);
                }}
                onPointerUp={(e) => {
                  if (isDrawingRef.current) {
                    isDrawingRef.current = false;
                    scratchAt(e.clientX, e.clientY, true);
                  }
                }}
                onPointerLeave={() => {
                  isDrawingRef.current = false;
                }}
                className="absolute inset-0 w-full h-full cursor-crosshair touch-none"
              />
            )}
          </div>

          {!scratchRevealed && (
            <button
              type="button"
              onClick={() => {
                triggerGentleHaptic(10);
                audioEngine.playSoftChime();
                setScratchRevealed(true);
                triggerFlowerReaction("SCRATCH_CARD_REVEALED", { force: true });
              }}
              className="mt-2 min-h-[38px] px-3 font-typewriter text-xs text-[#e8a7b5] hover:text-[#f3e6e0] underline cursor-pointer"
            >
              Tap to Reveal (keyboard / reduced-motion alternative)
            </button>
          )}
        </div>
      )}

      {/* Flower-Related Poetry Card */}
      <div className="mt-6 w-full max-w-2xl mx-auto z-10 px-2">
        <div className="paper-surface px-5 py-4 border border-[#c9a45c]/75 shadow-lg text-center">
          <p className="font-serif-italic text-sm sm:text-base text-[#4d0d18] leading-relaxed">
            “{getQuoteDisplayText(
              config.unfinishedSayings.find((q) => q.id === "unfin-8") || {
                originalText:
                  "If I could give a flower to every thought of you, even spring would run out of blossoms.",
              }
            )}”
          </p>
          <p className="font-handwriting text-lg text-[#8b1a2b] mt-1.5">
            {getQuoteDisplayText(
              config.unfinishedSayings.find((q) => q.id === "unfin-7") || {
                originalText:
                  "Tumhare hone se har din khaas nahi hota, par har aam din mein kuch khaas zaroor mil jaata hai.",
              }
            )}
          </p>
        </div>
      </div>

      {/* Back & Next */}
      <div className="mt-6 flex items-center justify-center gap-4 z-10">
        <PaperButton onClick={onBack} variant="cream" className="px-5 text-sm">
          <span aria-hidden="true">←</span>
          <span>Back</span>
        </PaperButton>
        <PaperButton onClick={onNext} variant="crimson" className="px-5 text-sm">
          <span>Next</span>
          <span aria-hidden="true">➜</span>
        </PaperButton>
      </div>

      {/* Secret Bouquet Ribbon Modal */}
      <AccessibleModal
        isOpen={ribbonModalOpen}
        onClose={() => setRibbonModalOpen(false)}
        ariaLabel="Bouquet Ribbon Secret Note"
        maxWidthClass="max-w-sm"
      >
        <div className="text-center py-2">
          <Sparkles className="w-7 h-7 text-[#8b1a2b] mx-auto mb-2" />
          <h3 className="font-script text-3xl text-[#5c0f1e] mb-2">
            Tied With Love
          </h3>
          <p className="font-handwriting text-2xl text-[#3b1219]">
            {config.hiddenMessages.bouquetRibbon}
          </p>
        </div>
      </AccessibleModal>
    </BackgroundLayer>
  );
};
