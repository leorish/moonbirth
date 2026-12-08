import React, { useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Heart, Sparkles, X } from "lucide-react";
import { FlowerMiniChoice } from "../config/birthdayConfig";
import { useBirthdayConfig } from "../context/ConfigContext";
import { ActiveFlowerBubble } from "../context/FlowerCompanionProvider";

import { MOTION_EASE, MOTION_SPRING } from "../utils/motionSystem";

interface FlowerSpeechBubbleProps {
  bubble: ActiveFlowerBubble | null;
  loveHeartsFilled: number;
  onDismiss: () => void;
  onSelectChoice: (choice: FlowerMiniChoice) => void;
  onSelectCompliment: (idx: number) => void;
  onOpenComplimentMenu: () => void;
  onFillLoveHeart: () => void;
}

export const FlowerSpeechBubble: React.FC<FlowerSpeechBubbleProps> = ({
  bubble,
  loveHeartsFilled,
  onDismiss,
  onSelectChoice,
  onSelectCompliment,
  onOpenComplimentMenu,
  onFillLoveHeart,
}) => {
  const { config, effectiveMotionEnabled } = useBirthdayConfig();

  useEffect(() => {
    if (!bubble) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onDismiss();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [bubble, onDismiss]);

  return (
    <AnimatePresence mode="wait">
      {bubble && (
        <motion.div
          key={bubble.id}
          role="region"
          aria-label="Flower Companion message"
          initial={effectiveMotionEnabled ? { opacity: 0, y: 12, scale: 0.95 } : { opacity: 0 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={
            effectiveMotionEnabled
              ? {
                  opacity: 0,
                  y: 6,
                  scale: 0.96,
                  transition: { duration: 0.16, ease: MOTION_EASE.exit },
                }
              : { opacity: 0, transition: { duration: 0.12 } }
          }
          transition={
            effectiveMotionEnabled
              ? { ...MOTION_SPRING.paper, opacity: { duration: 0.2, ease: MOTION_EASE.silk } }
              : { duration: 0.15 }
          }
          className="pointer-events-auto relative w-[min(70vw,265px)] sm:w-[300px] paper-surface rounded-xl border-2 border-[#c9a45c] p-3 pr-8 sm:p-3.5 sm:pr-9 shadow-[0_18px_40px_rgba(0,0,0,0.68)] text-left mb-0 sm:mb-2"
        >
          {/* Close button */}
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss flower message"
            className="absolute top-1.5 right-1.5 min-w-[34px] min-h-[34px] rounded-full flex items-center justify-center text-[#5c0f1e]/80 hover:bg-[#8b1a2b] hover:text-[#f3e6e0] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Main bubble copy */}
          <p className="font-handwriting text-xl sm:text-[22px] leading-snug text-[#3b1219]">
            {bubble.text}
          </p>

          {bubble.replySticker && (
            <p className="mt-1 text-base" aria-hidden="true">
              {bubble.replySticker}
            </p>
          )}

          {bubble.replyText && (
            <p className="mt-1.5 font-typewriter text-xs text-[#8b1a2b]">
              {bubble.replyText}
            </p>
          )}

          {/* Mini-conversation branching choices */}
          {bubble.conversation && (
            <div className="mt-2.5 flex flex-col gap-1.5">
              {bubble.conversation.choices.map((ch, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onSelectChoice(ch)}
                  className="min-h-[38px] w-full text-left px-3 py-1.5 rounded-sm bg-[#fffaf0] hover:bg-[#8b1a2b] text-[#3b1219] hover:text-[#f3e6e0] border border-[#b89f76] font-typewriter text-xs transition-colors cursor-pointer"
                >
                  {ch.label}
                </button>
              ))}
            </div>
          )}

          {/* Secret 2: Compliment the Flower options */}
          {bubble.showComplimentMenu && (
            <div className="mt-2.5 flex flex-col gap-1.5">
              {config.flowerCompliments.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onSelectCompliment(idx)}
                  className="min-h-[38px] w-full text-left px-3 py-1.5 rounded-sm bg-[#fffaf0] hover:bg-[#8b1a2b] text-[#3b1219] hover:text-[#f3e6e0] border border-[#c9a45c] font-typewriter text-xs transition-colors cursor-pointer"
                >
                  &ldquo;{opt.choice}&rdquo;
                </button>
              ))}
            </div>
          )}

          {/* Secret 3: Give Some Love (3-heart bloom meter) */}
          {bubble.showLoveMeter && (
            <div className="mt-2.5 flex items-center justify-between gap-2 bg-[#f3e6ce] px-2.5 py-2 rounded-sm border border-[#c9a45c]/60">
              <div className="flex items-center gap-1" aria-label={`${loveHeartsFilled} of 3 love hearts filled`}>
                {[0, 1, 2].map((i) => (
                  <Heart
                    key={i}
                    className={`w-4 h-4 ${
                      i < loveHeartsFilled
                        ? "text-[#8b1a2b] fill-[#8b1a2b]"
                        : "text-[#8b1a2b]/35"
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={onFillLoveHeart}
                className="min-h-[34px] px-3 py-1 rounded-sm bg-[#8b1a2b] text-[#f3e6e0] font-typewriter text-xs hover:bg-[#a11f34] cursor-pointer"
              >
                Give Love ♥
              </button>
            </div>
          )}

          {/* Optional quick actions footer when no choice menu is open */}
          {!bubble.conversation && !bubble.showComplimentMenu && !bubble.showLoveMeter && (
            <div className="mt-2.5 pt-2 border-t border-[#8b1a2b]/15 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={onOpenComplimentMenu}
                className="min-h-[34px] px-2 py-1 font-typewriter text-[11px] text-[#8b1a2b] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Sparkles className="w-3 h-3" />
                <span>Compliment</span>
              </button>
              <button
                type="button"
                onClick={onFillLoveHeart}
                className="min-h-[34px] px-2 py-1 font-typewriter text-[11px] text-[#5c0f1e] hover:text-[#8b1a2b] flex items-center gap-1 cursor-pointer"
              >
                <Heart className="w-3 h-3 fill-[#e8a7b5] text-[#8b1a2b]" />
                <span>Give Love ({Math.min(3, loveHeartsFilled)}/3)</span>
              </button>
            </div>
          )}

          {/* Pointer tail toward blossom */}
          <span
            aria-hidden="true"
            className="hidden sm:block absolute -bottom-2 right-8 w-3.5 h-3.5 bg-[#e8dcc4] border-r-2 border-b-2 border-[#c9a45c] rotate-45"
          />
          <span
            aria-hidden="true"
            className="sm:hidden absolute bottom-6 -right-2 w-3 h-3 bg-[#e8dcc4] border-t-2 border-r-2 border-[#c9a45c] rotate-45"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
};
