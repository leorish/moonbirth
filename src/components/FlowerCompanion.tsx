import React from "react";
import { motion } from "motion/react";
import { Eye, EyeOff, Smile } from "lucide-react";
import { useBirthdayConfig } from "../context/ConfigContext";
import { useFlowerCompanion } from "../context/FlowerCompanionProvider";
import { FlowerCharacter } from "./FlowerCharacter";
import { FlowerSpeechBubble } from "./FlowerSpeechBubble";

/**
 * Floating Flower Companion anchored unobtrusively on Screens 1-10.
 * Never blocks navigation bars or photos, and remembers Hide preference for the session.
 */
export const FlowerCompanion: React.FC = () => {
  const {
    config,
    progress,
    cuteExpressionsEnabled,
    setCuteExpressionsEnabled,
    effectiveMotionEnabled,
  } = useBirthdayConfig();

  const {
    mood,
    isReacting,
    isHidden,
    bloomLevel,
    loveHeartsFilled,
    activeBubble,
    tapFlower,
    dismissBubble,
    selectConversationChoice,
    openComplimentMenu,
    selectComplimentOption,
    fillLoveHeart,
    setHidden,
  } = useFlowerCompanion();

  // Only show during Scrapbook Screens 1-10 when companion is enabled
  if (!config.enableFlowerCompanion || progress.currentScreen < 1) {
    return null;
  }

  // Minimized discreet restore control
  if (isHidden) {
    return (
      <div className="fixed bottom-3 right-3 z-30 pointer-events-none">
        <button
          type="button"
          onClick={() => setHidden(false)}
          aria-label="Show Flower Companion"
          className="pointer-events-auto min-h-[40px] px-3 py-1.5 rounded-full bg-[#120508]/85 backdrop-blur-sm border border-[#c9a45c]/50 text-[#e8dcc4] hover:text-[#e8a7b5] font-typewriter text-xs flex items-center gap-1.5 shadow-lg cursor-pointer"
        >
          <Eye className="w-3.5 h-3.5 text-[#e8a7b5]" />
          <span>Blossom</span>
        </button>
      </div>
    );
  }

  return (
    <aside
      aria-label="Cherry Blossom Companion"
      className="fixed bottom-2 right-2 sm:bottom-5 sm:right-5 z-30 pointer-events-none flex flex-row items-end gap-2 sm:flex-col sm:items-end sm:gap-0"
    >
      <FlowerSpeechBubble
        bubble={activeBubble}
        loveHeartsFilled={loveHeartsFilled}
        onDismiss={dismissBubble}
        onSelectChoice={selectConversationChoice}
        onSelectCompliment={selectComplimentOption}
        onOpenComplimentMenu={openComplimentMenu}
        onFillLoveHeart={fillLoveHeart}
      />

      <div className="pointer-events-auto flex flex-col items-end gap-1 shrink-0">
        <motion.button
          type="button"
          onClick={tapFlower}
          whileHover={effectiveMotionEnabled ? { scale: 1.08 } : undefined}
          whileTap={{ scale: 0.93 }}
          aria-label="Tap Cherry Blossom Companion to chat"
          title="Tap me!"
          className="relative min-w-[50px] min-h-[54px] sm:min-w-[84px] sm:min-h-[92px] flex items-center justify-center rounded-full bg-[#120508]/45 backdrop-blur-[2px] border border-[#c9a45c]/35 shadow-[0_10px_28px_rgba(0,0,0,0.5)] cursor-pointer focus-visible:ring-2 focus-visible:ring-[#c9a45c]"
        >
          <FlowerCharacter
            mood={mood}
            isReacting={isReacting}
            showExpressions={cuteExpressionsEnabled}
            bloomLevel={bloomLevel}
            reducedMotion={!effectiveMotionEnabled}
            className="w-12 h-14 sm:w-20 sm:h-24"
          />
        </motion.button>

        {/* Compact accessible controls below flower */}
        <div className="flex items-center gap-0.5 sm:gap-1 bg-[#120508]/80 backdrop-blur-xs border border-[#c9a45c]/35 rounded-full px-1 sm:px-1.5 py-0.5 shadow-md">
          <button
            type="button"
            onClick={() => setCuteExpressionsEnabled(!cuteExpressionsEnabled)}
            aria-pressed={cuteExpressionsEnabled}
            aria-label={
              cuteExpressionsEnabled
                ? "Cute Expressions On — switch to pure botanical"
                : "Cute Expressions Off — enable reaction expressions"
            }
            title={cuteExpressionsEnabled ? "Cute Expressions: On" : "Cute Expressions: Off"}
            className={`min-w-[26px] min-h-[26px] sm:min-w-[30px] sm:min-h-[30px] flex items-center justify-center rounded-full cursor-pointer transition-colors ${
              cuteExpressionsEnabled
                ? "text-[#e8a7b5] hover:bg-[#8b1a2b]/40"
                : "text-[#e8dcc4]/50 hover:text-[#e8dcc4]"
            }`}
          >
            <Smile className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setHidden(true)}
            aria-label="Hide Flower Companion"
            title="Hide Flower Companion"
            className="min-w-[26px] min-h-[26px] sm:min-w-[30px] sm:min-h-[30px] flex items-center justify-center rounded-full text-[#e8dcc4]/75 hover:text-[#e8a7b5] cursor-pointer transition-colors"
          >
            <EyeOff className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
};
