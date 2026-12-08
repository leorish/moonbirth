import React, { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX, Heart, Sparkles, Camera, Film, Mail, SlidersHorizontal } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { PhotoItem } from "../config/birthdayConfig";
import { resolvePhotoSrc } from "../config/loveNotesData";
import { MusicControlPopover } from "./MusicControlPopover";
import { useBirthdayConfig } from "../context/ConfigContext";
import { MOTION_EASE, TACTILE_BUTTON_MOTION } from "../utils/motionSystem";

export type BgTheme = "gingham" | "damask" | "velvet";

/**
 * Full-viewport themed background wrapper with optional wooden skirting board on damask rooms
 */
export const BackgroundLayer: React.FC<{
  theme: BgTheme;
  withSkirting?: boolean;
  children: React.ReactNode;
}> = ({ theme, withSkirting = false, children }) => {
  const bgClass =
    theme === "gingham"
      ? "bg-gingham"
      : theme === "damask"
      ? "bg-damask"
      : "bg-velvet";

  return (
    <div
      className={`relative min-h-[100dvh] w-full ${bgClass} flex flex-col items-center justify-center overflow-x-hidden`}
    >
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            "radial-gradient(circle at 50% 45%, transparent 45%, rgba(12, 2, 5, 0.72) 100%)",
        }}
      />

      {/* Safe-area responsive centered stage (16:9 feel on desktop, portrait-friendly on phones) */}
      <div className="relative z-10 w-full max-w-6xl min-h-[100dvh] md:min-h-[min(86dvh,780px)] md:my-6 px-4 sm:px-8 pt-16 pb-32 sm:pb-14 flex flex-col items-center justify-center">
        {children}
      </div>

      {withSkirting && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed bottom-0 left-0 right-0 h-8 sm:h-10 z-10 border-t-2 border-[#4d2817]"
          style={{
            background:
              "linear-gradient(180deg, #33160c 0%, #240e07 40%, #160804 100%)",
            boxShadow: "0 -6px 18px rgba(0, 0, 0, 0.6)",
          }}
        >
          <div className="w-full h-[2px] mt-1.5 bg-[#5c301c] opacity-60" />
        </div>
      )}
    </div>
  );
};

/**
 * Vintage Embossed Paper Button (>= 44px tap target, keyboard-friendly, tactile spring response)
 */
export const PaperButton: React.FC<{
  children: React.ReactNode;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  variant?: "cream" | "crimson" | "gold";
  className?: string;
  type?: "button" | "submit";
  ariaLabel?: string;
  disabled?: boolean;
}> = ({
  children,
  onClick,
  variant = "cream",
  className = "",
  type = "button",
  ariaLabel,
  disabled = false,
}) => {
  const { effectiveMotionEnabled } = useBirthdayConfig();
  const styles =
    variant === "crimson"
      ? "bg-[#8b1a2b] text-[#f3e6e0] border-[#c9a45c]/70 hover:bg-[#a11f34] shadow-[0_6px_18px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.2)]"
      : variant === "gold"
      ? "bg-[#c9a45c] text-[#240a0e] border-[#f3e6e0]/60 hover:bg-[#d8b46e] shadow-[0_6px_18px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.4)]"
      : "bg-[#e8dcc4] text-[#3b1219] border-[#b89f76] hover:bg-[#f2e8d4] shadow-[0_6px_18px_rgba(0,0,0,0.42),inset_0_1px_0_rgba(255,255,255,0.65)]";

  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick}
      aria-label={ariaLabel}
      whileHover={effectiveMotionEnabled && !disabled ? TACTILE_BUTTON_MOTION.hover : undefined}
      whileTap={!disabled ? TACTILE_BUTTON_MOTION.tap : undefined}
      className={`min-h-[44px] px-5 sm:px-6 py-2.5 rounded-sm border-2 font-typewriter text-sm sm:text-base tracking-wide whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 ${styles} ${className}`}
    >
      {children}
    </motion.button>
  );
};

/**
 * Resilient Scrapbook Photo Component:
 * Handles loading indicators, error fallbacks, and vintage scrapbook art cards.
 */
export const ScrapbookPhoto: React.FC<{
  photo: PhotoItem;
  className?: string;
  aspectClass?: string;
}> = ({ photo, className = "", aspectClass = "aspect-square" }) => {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setFailed(false);
    setLoaded(false);
  }, [photo.src]);

  const hasRealSrc =
    Boolean(photo.src) &&
    photo.src.trim() !== "" &&
    !photo.src.startsWith("PLACEHOLDER") &&
    !failed;

  const palettes = {
    heart: "from-[#4e101c] via-[#7a1b2e] to-[#2e0911]",
    flower: "from-[#5c1628] via-[#8b2841] to-[#2b0912]",
    stars: "from-[#2d1222] via-[#591834] to-[#190812]",
    camera: "from-[#3b1d19] via-[#6e3628] to-[#210d0b]",
    film: "from-[#291318] via-[#5c1927] to-[#17080b]",
    letter: "from-[#4a1a22] via-[#7c2b39] to-[#270b10]",
  };

  const motif = photo.motif || "heart";
  const gradient = palettes[motif];

  const MotifIcon = () => {
    switch (motif) {
      case "flower":
        return <Sparkles className="w-7 h-7 text-[#e8a7b5]" strokeWidth={1.5} />;
      case "camera":
        return <Camera className="w-7 h-7 text-[#e8dcc4]" strokeWidth={1.5} />;
      case "film":
        return <Film className="w-7 h-7 text-[#c9a45c]" strokeWidth={1.5} />;
      case "letter":
        return <Mail className="w-7 h-7 text-[#e8a7b5]" strokeWidth={1.5} />;
      case "stars":
        return <Sparkles className="w-7 h-7 text-[#c9a45c]" strokeWidth={1.5} />;
      default:
        return <Heart className="w-7 h-7 text-[#e8a7b5] fill-[#e8a7b5]/30" strokeWidth={1.5} />;
    }
  };

  if (hasRealSrc) {
    return (
      <div className={`relative overflow-hidden bg-[#240a0e] ${aspectClass} ${className}`}>
        {!loaded && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#2a0c12] animate-pulse">
            <Heart className="w-5 h-5 text-[#e8a7b5]/50" />
          </div>
        )}
        <img
          src={resolvePhotoSrc(photo.src)}
          alt={photo.caption || photo.label}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          style={{
            objectPosition: photo.objectPosition || "50% 30%",
          }}
          className={`w-full h-full ${
            photo.objectFit === "contain" ? "object-contain bg-[#1c070b]" : "object-cover"
          } transition-opacity duration-300 ${loaded ? "opacity-100" : "opacity-0"}`}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${gradient} ${aspectClass} flex flex-col items-center justify-center p-3 text-center select-none ${className}`}
    >
      <div className="absolute inset-2 border border-[#e8dcc4]/25 pointer-events-none" />
      <div className="absolute top-3 left-3 w-2.5 h-2.5 border-t border-l border-[#c9a45c]/60 pointer-events-none" />
      <div className="absolute top-3 right-3 w-2.5 h-2.5 border-t border-r border-[#c9a45c]/60 pointer-events-none" />
      <div className="absolute bottom-3 left-3 w-2.5 h-2.5 border-b border-l border-[#c9a45c]/60 pointer-events-none" />
      <div className="absolute bottom-3 right-3 w-2.5 h-2.5 border-b border-r border-[#c9a45c]/60 pointer-events-none" />

      <div className="mb-1.5 opacity-90">
        <MotifIcon />
      </div>
      <span className="font-typewriter text-xs sm:text-sm text-[#f3e6e0] tracking-wider">
        {photo.label}
      </span>
      {photo.dateLabel && (
        <span className="font-handwriting text-xs text-[#e8a7b5]/90 mt-0.5">
          {photo.dateLabel}
        </span>
      )}
    </div>
  );
};

/**
 * Persistent Top UI: 10 Heart Progress + Mute/Unmute + Scrapbook Options / Creator Drawer
 */
export const PersistentHud: React.FC<{
  currentScreen: number;
  totalScreens?: number;
  isMuted: boolean;
  onToggleMute: () => void;
  onJumpScreen?: (screen: number) => void;
  onOpenOptions: () => void;
  onMutedReaction?: () => void;
}> = ({
  currentScreen,
  totalScreens = 10,
  onJumpScreen,
  onOpenOptions,
  onMutedReaction,
}) => {
  return (
    <header className="fixed top-0 left-0 right-0 z-40 px-2.5 sm:px-6 py-2 flex items-center justify-between pointer-events-none">
      {/* 10-Heart Progress */}
      <nav
        aria-label="Scrapbook pages 1 to 10"
        className="pointer-events-auto flex items-center gap-0.5 sm:gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-[#120508]/75 backdrop-blur-sm border border-[#c9a45c]/30 shadow-md"
      >
        {Array.from({ length: totalScreens }).map((_, idx) => {
          const step = idx + 1;
          const filled = step <= currentScreen;
          const active = step === currentScreen;
          return (
            <button
              key={step}
              type="button"
              onClick={() => onJumpScreen?.(step)}
              title={`Page ${step}`}
              aria-label={`Go to page ${step} of ${totalScreens}`}
              aria-current={active ? "page" : undefined}
              className={`min-w-[24px] min-h-[34px] sm:min-w-[28px] flex items-center justify-center transition-transform cursor-pointer ${
                active ? "scale-125" : "hover:scale-110"
              }`}
            >
              <Heart
                className={`w-3.5 h-3.5 sm:w-4 sm:h-4 transition-colors duration-300 ${
                  filled
                    ? "text-[#e8a7b5] fill-[#8b1a2b]"
                    : "text-[#e8dcc4]/35 fill-transparent"
                }`}
                strokeWidth={1.8}
              />
            </button>
          );
        })}
      </nav>

      {/* Right Utility Controls */}
      <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={onOpenOptions}
          aria-label="Scrapbook settings and content customizer"
          title="Scrapbook Options & Customize"
          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-[#120508]/75 backdrop-blur-sm border border-[#c9a45c]/40 text-[#e8dcc4] hover:text-[#e8a7b5] hover:border-[#e8a7b5]/60 transition-all shadow-md cursor-pointer active:scale-95"
        >
          <SlidersHorizontal className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        <MusicControlPopover onMutedReaction={onMutedReaction} />
      </div>
    </header>
  );
};

/**
 * 3-layer depth falling petals & antique gold sparkles canvas overlay.
 * Uses delta-time integration (refresh-rate independent), caps DPR on mobile,
 * caps large delta jumps, and pauses automatically when hidden or reduced-motion.
 */
export const PetalsCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { animationIntensity, effectiveMotionEnabled } = useBirthdayConfig();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (!effectiveMotionEnabled) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    let animId = 0;
    let lastTime = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let resizeTimer = 0;

    const applySize = () => {
      const nextW = window.innerWidth;
      const nextH = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, nextW < 640 ? 1.5 : 2);
      width = nextW;
      height = nextH;
      canvas.width = Math.round(nextW * dpr);
      canvas.height = Math.round(nextH * dpr);
      canvas.style.width = `${nextW}px`;
      canvas.style.height = `${nextH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    applySize();

    const handleResize = () => {
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(applySize, 120);
    };
    window.addEventListener("resize", handleResize, { passive: true });

    const isCompactViewport = width < 640;
    const count =
      animationIntensity === "gentle"
        ? isCompactViewport
          ? 8
          : 12
        : isCompactViewport
        ? 16
        : 26;
    const speedMul = animationIntensity === "gentle" ? 0.62 : 1;

    interface Particle {
      x: number;
      y: number;
      size: number;
      speedY: number; // px / sec
      speedX: number; // px / sec
      waveAmp: number;
      waveFreq: number;
      wavePhase: number;
      rot: number;
      rotSpeed: number; // rad / sec
      depth: 0 | 1 | 2; // 0 = far, 1 = mid, 2 = near
      type: "petal" | "sparkle";
      alpha: number;
    }

    const createParticle = (index: number, randomY: boolean): Particle => {
      const depth = (index % 3) as 0 | 1 | 2;
      const depthFactor = depth === 0 ? 0.65 : depth === 1 ? 1 : 1.38;
      const isSparkle = index % 4 === 0;

      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -18 - Math.random() * 24,
        size: isSparkle
          ? (1.7 + Math.random() * 1.4) * depthFactor
          : (4.2 + Math.random() * 3.4) * depthFactor,
        speedY: (20 + Math.random() * 24) * depthFactor * speedMul,
        speedX: (-10 + Math.random() * 20) * depthFactor * speedMul,
        waveAmp: (8 + Math.random() * 14) * depthFactor,
        waveFreq: 0.55 + Math.random() * 0.6,
        wavePhase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (-0.85 + Math.random() * 1.7) * speedMul,
        depth,
        type: isSparkle ? "sparkle" : "petal",
        alpha: (depth === 0 ? 0.14 : depth === 1 ? 0.24 : 0.34) + Math.random() * 0.08,
      };
    };

    const particles: Particle[] = Array.from({ length: count }, (_, i) =>
      createParticle(i, true)
    );

    const draw = (timestamp: number) => {
      if (document.hidden) {
        animId = 0;
        lastTime = 0;
        return;
      }

      if (lastTime === 0) {
        lastTime = timestamp;
      }
      // Cap dt at 50ms so returning from background never jumps
      const dt = Math.min(0.05, Math.max(0.001, (timestamp - lastTime) / 1000));
      lastTime = timestamp;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.wavePhase += p.waveFreq * dt;
        p.y += p.speedY * dt;
        p.x += p.speedX * dt + Math.cos(p.wavePhase) * p.waveAmp * dt;
        p.rot += p.rotSpeed * dt;

        if (p.y > height + 24) {
          p.y = -20;
          p.x = Math.random() * width;
        }
        if (p.x > width + 24) p.x = -20;
        if (p.x < -24) p.x = width + 20;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.alpha;

        if (p.type === "petal") {
          ctx.fillStyle = p.depth === 2 ? "#f0b4c2" : "#e8a7b5";
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = "#c9a45c";
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      animId = window.requestAnimationFrame(draw);
    };

    const handleVisibility = () => {
      if (document.hidden) {
        if (animId) {
          window.cancelAnimationFrame(animId);
          animId = 0;
        }
        lastTime = 0;
      } else if (!animId) {
        lastTime = 0;
        animId = window.requestAnimationFrame(draw);
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    if (!document.hidden) {
      animId = window.requestAnimationFrame(draw);
    }

    return () => {
      if (animId) window.cancelAnimationFrame(animId);
      if (resizeTimer) window.clearTimeout(resizeTimer);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("resize", handleResize);
    };
  }, [animationIntensity, effectiveMotionEnabled]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20"
    />
  );
};

export interface HeartBurst {
  id: number;
  x: number;
  y: number;
}

export const TapHeartsOverlay: React.FC<{ bursts: HeartBurst[] }> = ({ bursts }) => {
  const { animationIntensity, effectiveMotionEnabled } = useBirthdayConfig();
  if (!effectiveMotionEnabled) return null;

  const heartIndices = animationIntensity === "gentle" ? [0, 1, 2] : [0, 1, 2, 3, 4];

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      <AnimatePresence>
        {bursts.map((burst) => (
          <div
            key={burst.id}
            style={{ left: burst.x, top: burst.y }}
            className="absolute -translate-x-1/2 -translate-y-1/2"
          >
            {heartIndices.map((i) => {
              const stepAngle = 360 / heartIndices.length;
              const angle = (i * stepAngle - 90) * (Math.PI / 180);
              const dist = 20 + (i % 2) * 12;
              return (
                <motion.span
                  key={i}
                  initial={{ x: 0, y: 0, scale: 0.45, opacity: 0.95 }}
                  animate={{
                    x: Math.cos(angle) * dist,
                    y: Math.sin(angle) * dist - 14,
                    scale: [0.65, 1.05, 0.5],
                    opacity: 0,
                  }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.58, ease: MOTION_EASE.silk }}
                  className="absolute text-[#e8a7b5] text-sm select-none"
                >
                  ♥
                </motion.span>
              );
            })}
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
};
