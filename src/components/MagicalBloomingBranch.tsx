import React, { useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { MOTION_EASE, MOTION_SPRING } from "../utils/motionSystem";

export type BudBloomState = "DORMANT" | "WAKING" | "OPENING" | "BLOOMED" | "REACTING";

export interface BranchBudNode {
  id: string;
  index: number;
  anchorPosition: { x: number; y: number };
  branchAngle: number;
  scale: number;
  bloomState: BudBloomState;
  bloomProgress: number;
  interactionCount: number;
}

// 16 organically arranged bud coordinates forming an artistic asymmetrical bough
// whose blossoms subtly trace a celebratory heart silhouette when open
const BASE_BUD_LAYOUT: Array<{
  x: number;
  y: number;
  angle: number;
  scale: number;
}> = [
  { x: 185, y: 245, angle: -28, scale: 0.94 }, // 1: lower-left heart dip
  { x: 132, y: 205, angle: -42, scale: 0.9 },  // 2: left sweep
  { x: 96, y: 150, angle: -34, scale: 1.02 },  // 3: left curve
  { x: 112, y: 92, angle: -18, scale: 0.95 },  // 4: upper-left arch
  { x: 162, y: 58, angle: -6, scale: 1.06 },   // 5: top-left lobe
  { x: 215, y: 74, angle: 12, scale: 0.92 },   // 6: left inner dip
  { x: 252, y: 106, angle: 0, scale: 0.96 },   // 7: center heart cleft
  { x: 292, y: 72, angle: -10, scale: 0.95 },  // 8: right inner dip
  { x: 344, y: 58, angle: 14, scale: 1.05 },   // 9: top-right lobe
  { x: 392, y: 96, angle: 26, scale: 0.98 },   // 10: upper-right arch
  { x: 404, y: 156, angle: 38, scale: 1.0 },   // 11: right curve
  { x: 365, y: 212, angle: 32, scale: 0.92 },  // 12: right sweep
  { x: 312, y: 248, angle: 22, scale: 0.96 },  // 13: lower-right heart dip
  { x: 248, y: 282, angle: -8, scale: 0.98 },  // 14: heart point lower blossom
  { x: 182, y: 158, angle: -14, scale: 0.86 }, // 15: inner bough blossom
  { x: 250, y: 186, angle: 8, scale: 1.16 },   // 16: crown golden-pink center blossom
];

interface SingleBudProps {
  bud: BranchBudNode;
  isBloomHeartMode: boolean;
  isActive: boolean;
  reducedMotion: boolean;
  gentleMotion: boolean;
  onTapBud: (index: number) => void;
}

const CherryBudItem: React.FC<SingleBudProps> = React.memo(
  ({ bud, isBloomHeartMode, isActive, reducedMotion, gentleMotion, onTapBud }) => {
    const isBloomed =
      bud.bloomState === "OPENING" ||
      bud.bloomState === "BLOOMED" ||
      bud.bloomState === "REACTING";
    const isCrown = bud.index === 15;
    const { x, y } = bud.anchorPosition;
    const petalStagger = reducedMotion ? 0 : gentleMotion ? 0.025 : 0.045;

    return (
      <g transform={`translate(${x}, ${y}) rotate(${bud.branchAngle}) scale(${bud.scale})`}>
        {/* Soft glowing aura behind bloomed blossom (extra warm for crown blossom #16 & heart mode) */}
        {(isBloomed || isActive) && (
          <circle
            cx="0"
            cy="0"
            r={isCrown ? 30 : isBloomHeartMode ? 25 : 21}
            fill={isCrown ? "rgba(247, 223, 160, 0.36)" : "rgba(232, 167, 181, 0.24)"}
          />
        )}

        {/* Small calyx sepals at base */}
        <path d="M-4 4 L0 -5 L4 4 Z" fill="#5b2230" />

        {bud.bloomState === "WAKING" ? (
          /* STEP 2: A TINY HALF-OPEN BLOSSOM WAKES & PEEKS OUT */
          <motion.g
            initial={reducedMotion ? undefined : { scale: 0.55, opacity: 0.4 }}
            animate={
              reducedMotion
                ? { scale: 1, opacity: 1 }
                : { scale: 1, opacity: 1, rotate: [-3, 1.5, 0] }
            }
            transition={{
              scale: MOTION_SPRING.botanical,
              opacity: { duration: 0.45, ease: MOTION_EASE.silk },
              rotate: { duration: 0.72, ease: MOTION_EASE.unfold },
            }}
          >
            {[-28, 0, 28].map((deg, wIdx) => (
              <path
                key={wIdx}
                transform={`rotate(${deg})`}
                d="M0 2 C-5 -3, -6 -13, 0 -17 C6 -13, 5 -3, 0 2 Z"
                fill="#fce8ef"
                stroke="#e092a9"
                strokeWidth="0.7"
                opacity="0.95"
              />
            ))}
            <circle cx="0" cy="-3" r="2.6" fill="#e6b868" />
          </motion.g>
        ) : !isBloomed ? (
          /* DORMANT UNOPENED PINK BUD */
          <motion.g
            animate={
              reducedMotion
                ? undefined
                : {
                    scale: gentleMotion ? [1, 1.035, 1] : [1, 1.06, 1],
                    rotate: gentleMotion ? [-1, 1, -1] : [-1.8, 1.8, -1.8],
                  }
            }
            transition={{
              duration: 3.1 + (bud.index % 4) * 0.45,
              repeat: Infinity,
              ease: MOTION_EASE.wave,
            }}
          >
            <path
              d="M0 4 C-7 -2, -8 -14, 0 -19 C8 -14, 7 -2, 0 4 Z"
              fill={isCrown ? "#f4d58d" : "#e8a7b5"}
              stroke="#c96b85"
              strokeWidth="0.9"
            />
            <path
              d="M0 3 C-3 -3, -3 -12, 0 -17 C2 -12, 2 -3, 0 3 Z"
              fill="#fce4ec"
              opacity="0.7"
            />
            <circle cx="0" cy="-11" r="1.4" fill="#fff8fa" opacity="0.8" />
          </motion.g>
        ) : (
          /* LAYERED 5-PETAL CHERRY BLOSSOM IN FULL BLOOM (Staggered organic unfolding) */
          <motion.g
            key={`bloom-${bud.index}-${bud.interactionCount}`}
            initial={
              reducedMotion
                ? { scale: 1, opacity: 1 }
                : { scale: 0.4, opacity: 0.65, rotate: -12 }
            }
            animate={
              reducedMotion
                ? { scale: 1, opacity: 1 }
                : {
                    scale: 1,
                    opacity: 1,
                    rotate: 0,
                  }
            }
            transition={
              reducedMotion
                ? { duration: 0.15 }
                : {
                    scale: MOTION_SPRING.botanical,
                    rotate: { duration: 0.72, ease: MOTION_EASE.unfold },
                    opacity: { duration: 0.38, ease: MOTION_EASE.silk },
                  }
            }
          >
            {[0, 72, 144, 216, 288].map((deg, pIdx) => (
              <g key={pIdx} transform={`rotate(${deg})`}>
                <motion.g
                  initial={reducedMotion ? undefined : { scale: 0.35, opacity: 0.45 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={
                    reducedMotion
                      ? { duration: 0.12 }
                      : {
                          ...MOTION_SPRING.botanical,
                          delay: pIdx * petalStagger,
                          opacity: { duration: 0.36, delay: pIdx * petalStagger, ease: MOTION_EASE.silk },
                        }
                  }
                >
                  {/* Notched outer translucent pink-white cherry-blossom petal */}
                  <path
                    d="M0 0 C-7 -6, -11 -16, -5 -22 C-2 -24, -0.8 -21.5, 0 -19.5 C0.8 -21.5, 2 -24, 5 -22 C11 -16, 7 -6, 0 0 Z"
                    fill={isCrown ? "#fff2f6" : "#fce8ef"}
                    stroke={isCrown ? "#c9a45c" : "#e092a9"}
                    strokeWidth="0.65"
                    opacity="0.95"
                  />
                  {/* Soft inner blush gradient tone */}
                  <path
                    d="M0 -1.5 C-3.5 -7, -5.5 -14, -2 -18 C-0.5 -17, 0.5 -17, 2 -18 C5.5 -14, 3.5 -7, 0 -1.5 Z"
                    fill={isCrown ? "#f9d6df" : "#f5bfd0"}
                    opacity="0.58"
                  />
                </motion.g>
              </g>
            ))}

            {/* Warm golden blossom center & tiny stamen dots */}
            <circle cx="0" cy="0" r="5" fill="#9e2943" opacity="0.24" />
            <circle cx="0" cy="0" r="3.4" fill="#e6b868" />
            {[0, 60, 120, 180, 240, 300].map((sDeg) => {
              const rad = (sDeg * Math.PI) / 180;
              return (
                <g key={sDeg}>
                  <line
                    x1="0"
                    y1="0"
                    x2={Math.cos(rad) * 7.2}
                    y2={Math.sin(rad) * 7.2}
                    stroke="#c9a45c"
                    strokeWidth="0.55"
                  />
                  <circle
                    cx={Math.cos(rad) * 7.5}
                    cy={Math.sin(rad) * 7.5}
                    r="0.85"
                    fill="#fff1be"
                  />
                </g>
              );
            })}

            {/* Graceful curved drifting petal emitted right after blooming */}
            {!reducedMotion && bud.interactionCount > 0 && (
              <motion.ellipse
                initial={{ cx: 0, cy: 0, opacity: 0.85 }}
                animate={{
                  cx: [0, 7, 15],
                  cy: [0, 14, 34],
                  opacity: [0.85, 0.65, 0],
                }}
                transition={{ duration: 1.55, ease: MOTION_EASE.silk }}
                rx="3"
                ry="1.8"
                fill="#f8d2de"
              />
            )}
          </motion.g>
        )}

        {/* Active selection highlight ring */}
        {isActive && (
          <circle
            cx="0"
            cy="-4"
            r="24"
            fill="none"
            stroke="#c9a45c"
            strokeWidth="1.2"
            strokeDasharray="3 3"
          />
        )}

        {/* Generous invisible accessible touch target (>= 46px in viewport scale) */}
        <circle
          cx="0"
          cy="-4"
          r="24"
          fill="transparent"
          role="button"
          tabIndex={0}
          aria-label={`Cherry blossom bud ${bud.index + 1} of 16${
            isBloomed ? " (bloomed — tap to replay)" : " (tap to bloom)"
          }`}
          onClick={(e) => {
            e.stopPropagation();
            onTapBud(bud.index);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onTapBud(bud.index);
            }
          }}
          className="cursor-pointer focus:outline-none"
        />
      </g>
    );
  }
);
CherryBudItem.displayName = "CherryBudItem";

export interface MagicalBloomingBranchProps {
  openedBudIds: number[];
  activeBudIndex?: number | null;
  wakingBudIndex?: number | null;
  forceAllBloomed?: boolean;
  animateGrowth?: boolean;
  isInvitationReady?: boolean;
  isTransitioning?: boolean;
  isWatering?: boolean;
  isTickled?: boolean;
  isConfusedTilt?: boolean;
  isHappyBounce?: boolean;
  growthScale?: number;
  reducedMotion?: boolean;
  gentleMotion?: boolean;
  onTapBud?: (index: number) => void;
  onTapBranchStem?: () => void;
  className?: string;
}

export const MagicalBloomingBranch: React.FC<MagicalBloomingBranchProps> = React.memo(({
  openedBudIds,
  activeBudIndex = null,
  wakingBudIndex = null,
  forceAllBloomed = false,
  animateGrowth = false,
  isInvitationReady = false,
  isTransitioning = false,
  isWatering = false,
  isTickled = false,
  isConfusedTilt = false,
  isHappyBounce = false,
  growthScale = 1,
  reducedMotion = false,
  gentleMotion = false,
  onTapBud = () => {},
  onTapBranchStem,
  className = "w-full max-w-[460px]",
}) => {
  const bloomedCount = forceAllBloomed ? 16 : openedBudIds.length;
  const isHeartFormed = forceAllBloomed || bloomedCount >= 6;

  const buds: BranchBudNode[] = useMemo(
    () =>
      BASE_BUD_LAYOUT.map((pos, index) => {
        const isOpen = forceAllBloomed || openedBudIds.includes(index);
        const isWaking = !isOpen && wakingBudIndex === index;
        return {
          id: `bud-${index + 1}`,
          index,
          anchorPosition: { x: pos.x, y: pos.y },
          branchAngle: pos.angle,
          scale: pos.scale,
          bloomState: isOpen ? "BLOOMED" : isWaking ? "WAKING" : "DORMANT",
          bloomProgress: isOpen ? 1 : isWaking ? 0.45 : 0,
          interactionCount: isOpen ? 1 : 0,
        };
      }),
    [forceAllBloomed, openedBudIds, wakingBudIndex]
  );

  return (
    <div className={`relative select-none ${className}`}>
      {/* Animated Watering Can + Falling Droplets */}
      <AnimatePresence>
        {isWatering && (
          <motion.div
            initial={{ opacity: 0, x: 24, y: -12, rotate: 0 }}
            animate={{ opacity: 1, x: 0, y: 0, rotate: -26 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.45 }}
            aria-hidden="true"
            className="pointer-events-none absolute top-1 right-6 sm:right-12 z-20 flex flex-col items-start"
          >
            {/* Vintage brass watering can SVG */}
            <svg viewBox="0 0 80 60" className="w-16 h-12 drop-shadow-lg">
              <path d="M26 24 L56 24 L52 50 L28 50 Z" fill="#c9a45c" stroke="#5c0f1e" strokeWidth="1.8" />
              <path d="M54 27 C66 24, 68 42, 53 43" fill="none" stroke="#c9a45c" strokeWidth="3.5" />
              <path d="M27 38 L8 22 L12 18 L28 31 Z" fill="#b38d45" stroke="#5c0f1e" strokeWidth="1.4" />
              <ellipse cx="9" cy="19" rx="3" ry="5" transform="rotate(-40 9 19)" fill="#e8dcc4" />
            </svg>
            {/* Falling water droplets */}
            <div className="flex gap-2 -ml-4 mt-1">
              {[0, 1, 2, 3].map((drop) => (
                <motion.span
                  key={drop}
                  initial={{ y: 0, opacity: 0.95 }}
                  animate={{ y: 68, opacity: 0 }}
                  transition={{ duration: 0.75, delay: drop * 0.12 }}
                  className="w-1.5 h-3 rounded-full bg-[#b8e2f8] shadow-[0_0_6px_rgba(184,226,248,0.8)]"
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Organic Branch & 16 Interactive Cherry Blossoms */}
      <motion.svg
        viewBox="0 0 500 390"
        className="w-full h-auto overflow-visible drop-shadow-[0_18px_36px_rgba(0,0,0,0.65)]"
        animate={
          reducedMotion
            ? { scale: growthScale }
            : isTickled
            ? { rotate: [0, -3.2, 3.2, -2.2, 2.2, 0], scale: growthScale }
            : isConfusedTilt
            ? { rotate: [-5.5, -3.8, -5.2], scale: growthScale }
            : isHappyBounce
            ? { y: [0, -9, 0, -4, 0], scale: growthScale }
            : { rotate: gentleMotion ? [-0.45, 0.45, -0.45] : [-0.85, 0.85, -0.85], scale: growthScale }
        }
        transition={
          isTickled
            ? { duration: 0.55, ease: MOTION_EASE.silk }
            : isHappyBounce
            ? { duration: 0.65, ease: MOTION_EASE.unfold }
            : isConfusedTilt
            ? { duration: 0.55, ease: MOTION_EASE.silk }
            : { duration: 6.4, repeat: Infinity, ease: MOTION_EASE.wave }
        }
        style={{ transformOrigin: "245px 380px" }}
        aria-label="Interactive Cherry Blossom Branch with 16 buds"
      >
        <defs>
          <radialGradient id="branch-ambient-glow" cx="50%" cy="42%" r="48%">
            <stop
              offset="0%"
              stopColor={isTransitioning ? "#f4d58d" : "#e8a7b5"}
              stopOpacity={isTransitioning ? "0.42" : isHeartFormed ? "0.26" : "0.14"}
            />
            <stop offset="55%" stopColor="#c9a45c" stopOpacity={isTransitioning ? "0.22" : "0.07"} />
            <stop offset="100%" stopColor="#090608" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Warm dark-ground ambient radial glow */}
        <circle cx="250" cy="175" r={isTransitioning ? "215" : "185"} fill="url(#branch-ambient-glow)" />

        {/* Subtle golden heart constellation guide when multiple blooms open */}
        {isHeartFormed && (
          <motion.path
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: isTransitioning ? 0.6 : 0.35 }}
            transition={{ duration: 1.4, ease: MOTION_EASE.silk }}
            d="M250 112 C215 48, 100 58, 100 148 C100 220, 248 282, 248 282 C248 282, 404 220, 404 148 C404 58, 288 48, 250 112 Z"
            fill="none"
            stroke="#c9a45c"
            strokeWidth="1.3"
            strokeDasharray="5 6"
          />
        )}

        {/* Textured Main Cherry-Blossom Bough & Tapered Secondary Branches */}
        <g
          onClick={onTapBranchStem}
          className={onTapBranchStem ? "cursor-pointer" : undefined}
        >
          {/* Main trunk growing upward from lower center */}
          <motion.path
            d="M242 384 C244 330, 240 288, 250 245 C258 210, 252 175, 250 112"
            stroke="#3d2016"
            strokeWidth="11"
            strokeLinecap="round"
            fill="none"
            initial={animateGrowth && !reducedMotion ? { pathLength: 0 } : undefined}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.9, ease: MOTION_EASE.unfold }}
          />
          <motion.path
            d="M242 384 C245 330, 241 288, 251 245 C258 210, 253 175, 250 112"
            stroke="#633a29"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
            opacity="0.7"
            initial={animateGrowth && !reducedMotion ? { pathLength: 0 } : undefined}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.9, ease: MOTION_EASE.unfold }}
          />

          {/* Left arching bough (reaches buds 1..6 & 15) — gently unfolds outward when invitation is ready */}
          <motion.g
            animate={
              !reducedMotion && isInvitationReady
                ? { rotate: isTransitioning ? -5.5 : -2.5 }
                : { rotate: 0 }
            }
            transition={{ duration: 0.9, ease: MOTION_EASE.unfold }}
            style={{ transformOrigin: "246px 276px" }}
          >
            <motion.path
              d="M246 276 C210 264, 154 240, 118 188 C92 146, 98 92, 152 62 C182 48, 208 66, 220 78"
              stroke="#462519"
              strokeWidth="6.2"
              strokeLinecap="round"
              fill="none"
              initial={animateGrowth && !reducedMotion ? { pathLength: 0 } : undefined}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.85, delay: animateGrowth && !reducedMotion ? 0.25 : 0, ease: MOTION_EASE.unfold }}
            />
            <motion.path
              d="M246 276 C210 264, 154 240, 118 188 C92 146, 98 92, 152 62"
              stroke="#734532"
              strokeWidth="1.8"
              strokeLinecap="round"
              fill="none"
              opacity="0.65"
              initial={animateGrowth && !reducedMotion ? { pathLength: 0 } : undefined}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.85, delay: animateGrowth && !reducedMotion ? 0.25 : 0, ease: MOTION_EASE.unfold }}
            />
            {/* Left inner twig */}
            <motion.path
              d="M150 218 C164 196, 174 176, 184 158"
              stroke="#4c281c"
              strokeWidth="3.5"
              strokeLinecap="round"
              fill="none"
              initial={animateGrowth && !reducedMotion ? { pathLength: 0 } : undefined}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.55, delay: animateGrowth && !reducedMotion ? 0.5 : 0, ease: MOTION_EASE.silk }}
            />
          </motion.g>

          {/* Right arching bough (reaches buds 8..13) — gently unfolds outward when invitation is ready */}
          <motion.g
            animate={
              !reducedMotion && isInvitationReady
                ? { rotate: isTransitioning ? 5.5 : 2.5 }
                : { rotate: 0 }
            }
            transition={{ duration: 0.9, ease: MOTION_EASE.unfold }}
            style={{ transformOrigin: "250px 268px" }}
          >
            <motion.path
              d="M250 268 C295 256, 355 234, 386 184 C412 142, 402 88, 348 60 C318 46, 298 66, 288 76"
              stroke="#462519"
              strokeWidth="6.2"
              strokeLinecap="round"
              fill="none"
              initial={animateGrowth && !reducedMotion ? { pathLength: 0 } : undefined}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.85, delay: animateGrowth && !reducedMotion ? 0.28 : 0, ease: MOTION_EASE.unfold }}
            />
            <motion.path
              d="M250 268 C295 256, 355 234, 386 184 C412 142, 402 88, 348 60"
              stroke="#734532"
              strokeWidth="1.8"
              strokeLinecap="round"
              fill="none"
              opacity="0.65"
              initial={animateGrowth && !reducedMotion ? { pathLength: 0 } : undefined}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.85, delay: animateGrowth && !reducedMotion ? 0.28 : 0, ease: MOTION_EASE.unfold }}
            />
          </motion.g>

          {/* Subtle small twigs to crown & lower buds */}
          <motion.path
            d="M248 214 L250 186"
            stroke="#532d1f"
            strokeWidth="3.2"
            strokeLinecap="round"
            initial={animateGrowth && !reducedMotion ? { pathLength: 0 } : undefined}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.45, delay: animateGrowth && !reducedMotion ? 0.55 : 0, ease: MOTION_EASE.silk }}
          />
          <path d="M185 245 L205 256" stroke="#532d1f" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M312 248 L292 256" stroke="#532d1f" strokeWidth="2.8" strokeLinecap="round" />

          {/* Small sage-green leaves sprouting softly on trunk */}
          <motion.path
            d="M246 315 C226 306, 214 294, 222 286 C232 288, 240 298, 246 315 Z"
            fill="#4b6c47"
            stroke="#324a2f"
            strokeWidth="1"
            initial={animateGrowth && !reducedMotion ? { opacity: 0, scale: 0.5 } : undefined}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: animateGrowth && !reducedMotion ? 0.55 : 0, ease: MOTION_EASE.silk }}
          />
          <motion.path
            d="M252 296 C272 286, 284 274, 276 266 C266 268, 258 278, 252 296 Z"
            fill="#567a51"
            stroke="#324a2f"
            strokeWidth="1"
            initial={animateGrowth && !reducedMotion ? { opacity: 0, scale: 0.5 } : undefined}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: animateGrowth && !reducedMotion ? 0.62 : 0, ease: MOTION_EASE.silk }}
          />
        </g>

        {/* Warm Floating Golden Light Particles */}
        {!reducedMotion &&
          [
            { cx: 80, cy: 110, delay: 0 },
            { cx: 425, cy: 120, delay: 0.7 },
            { cx: 145, cy: 36, delay: 1.3 },
            { cx: 360, cy: 38, delay: 0.4 },
            { cx: 250, cy: 42, delay: 1.8 },
          ].map((pt, idx) => (
            <motion.circle
              key={`gold-pt-${idx}`}
              cx={pt.cx}
              cy={pt.cy}
              r="2.1"
              fill="#f4d58d"
              animate={{
                opacity: gentleMotion ? [0.25, 0.65, 0.25] : [0.25, 0.95, 0.25],
                y: gentleMotion ? [0, -4, 0] : [0, -8, 0],
              }}
              transition={{ duration: 3.6, repeat: Infinity, delay: pt.delay, ease: MOTION_EASE.wave }}
            />
          ))}

        {/* 16 Interactive Buds */}
        {buds.map((bud) => (
          <CherryBudItem
            key={bud.id}
            bud={bud}
            isBloomHeartMode={isHeartFormed}
            isActive={activeBudIndex === bud.index}
            reducedMotion={reducedMotion}
            gentleMotion={gentleMotion}
            onTapBud={onTapBud}
          />
        ))}
      </motion.svg>
    </div>
  );
});
MagicalBloomingBranch.displayName = "MagicalBloomingBranch";
