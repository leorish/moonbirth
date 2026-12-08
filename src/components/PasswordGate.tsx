import React, { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { Eye, EyeOff, Lock, Moon, Sparkles } from "lucide-react";
import { triggerGentleHaptic } from "../utils/audioEngine";
import { MOTION_EASE } from "../utils/motionSystem";
import { PinkPeonySvg, RedLilySvg } from "./SvgIllustrations";

const ACCESS_CODE = "mymoon";
export const PASSWORD_SESSION_KEY = "prachi_scrapbook_unlocked_v1";

export function isSessionUnlocked(): boolean {
  try {
    return window.sessionStorage.getItem(PASSWORD_SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

export function setSessionUnlocked(unlocked: boolean): void {
  try {
    if (unlocked) {
      window.sessionStorage.setItem(PASSWORD_SESSION_KEY, "1");
    } else {
      window.sessionStorage.removeItem(PASSWORD_SESSION_KEY);
    }
  } catch {
    // Ignore storage errors in restricted browsing contexts
  }
}

export function verifyAccessPassword(input: string): boolean {
  return input.trim().toLowerCase() === ACCESS_CODE;
}

interface PasswordGateProps {
  onUnlock: () => void;
}

export const PasswordGate: React.FC<PasswordGateProps> = ({ onUnlock }) => {
  const [value, setValue] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shakeTick, setShakeTick] = useState(0);
  const [unlocking, setUnlocking] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    document.title = "A Little Secret For You";
    inputRef.current?.focus();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (unlocking) return;

    if (verifyAccessPassword(value)) {
      triggerGentleHaptic(14);
      setError(null);
      setUnlocking(true);
      setSessionUnlocked(true);
      window.setTimeout(() => {
        onUnlock();
      }, 360);
    } else {
      triggerGentleHaptic(22);
      setError("That isn't our secret word — try again ♥");
      setShakeTick((t) => t + 1);
      inputRef.current?.focus();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: unlocking ? 0 : 1 }}
      transition={{ duration: 0.36, ease: MOTION_EASE.silk }}
      className="bg-velvet relative min-h-[100dvh] w-full flex items-center justify-center p-4 sm:p-6 overflow-hidden select-none"
    >
      {/* Subtle vintage botanicals */}
      <div className="pointer-events-none absolute top-8 left-4 opacity-55">
        <RedLilySvg className="w-20 h-20 sm:w-28 sm:h-28" />
      </div>
      <div className="pointer-events-none absolute bottom-6 right-4 opacity-55">
        <PinkPeonySvg className="w-20 h-20 sm:w-28 sm:h-28" />
      </div>

      {/* Aged Cream Sealed Entry Card */}
      <motion.div
        key={shakeTick}
        initial={shakeTick > 0 ? { x: -8 } : { opacity: 0, y: 18, scale: 0.96 }}
        animate={
          shakeTick > 0
            ? { x: [0, -8, 8, -5, 5, 0] }
            : { opacity: 1, y: 0, scale: 1 }
        }
        transition={
          shakeTick > 0
            ? { duration: 0.36 }
            : { duration: 0.55, ease: MOTION_EASE.silk }
        }
        className="paper-surface relative w-full max-w-md p-6 sm:p-9 border-2 border-[#c9a45c] shadow-[0_26px_70px_rgba(0,0,0,0.78)]"
      >
        {/* Masking tape strip */}
        <div
          aria-hidden="true"
          className="absolute -top-3.5 left-1/2 -translate-x-1/2 w-24 h-6 bg-[#d6c297]/85 -rotate-2 shadow-xs"
        />

        <div className="border border-[#8b1a2b]/30 p-5 sm:p-7 text-center">
          {/* Crescent Moon & Lock Emblem */}
          <div className="mx-auto mb-3 w-12 h-12 rounded-full bg-[#5c0f1e] border border-[#c9a45c] shadow-md flex items-center justify-center text-[#f3e6e0]">
            <Moon className="w-5 h-5 text-[#e8dcc4] fill-[#e8dcc4]/20" strokeWidth={1.6} />
          </div>

          <p className="font-typewriter text-[11px] uppercase tracking-[0.26em] text-[#8b1a2b] mb-1">
            Private Scrapbook
          </p>
          <h1 className="font-script text-4xl sm:text-5xl text-[#5c0f1e] leading-tight">
            For Prachi Only
          </h1>
          <p className="font-serif-italic text-sm text-[#5c0f1e]/85 mt-1.5 mb-6">
            Enter our secret word to open your birthday keepsake
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <Lock
                aria-hidden="true"
                className="w-4 h-4 text-[#8b1a2b]/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                ref={inputRef}
                type={showPassword ? "text" : "password"}
                value={value}
                onChange={(e) => {
                  setValue(e.target.value);
                  if (error) setError(null);
                }}
                autoComplete="off"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                aria-label="Enter secret password"
                placeholder="Enter secret password..."
                className="w-full min-h-[46px] pl-10 pr-11 py-2.5 bg-[#fffaf0] border border-[#b89f76] focus:border-[#8b1a2b] focus:outline-none focus:ring-2 focus:ring-[#c9a45c]/60 rounded-xs font-typewriter text-sm text-[#3b1219] placeholder:text-[#8b1a2b]/45"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 min-w-[34px] min-h-[34px] flex items-center justify-center text-[#5c0f1e]/75 hover:text-[#8b1a2b] cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {error && (
              <p
                role="alert"
                className="font-typewriter text-xs text-[#8b1a2b] bg-[#8b1a2b]/10 border border-[#8b1a2b]/30 px-3 py-2 rounded-xs"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={unlocking}
              className="w-full min-h-[46px] px-5 py-2.5 rounded-xs bg-[#8b1a2b] hover:bg-[#a11f34] active:scale-[0.99] border border-[#c9a45c] text-[#f3e6e0] font-typewriter text-sm tracking-wider shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              <Sparkles className="w-4 h-4 text-[#e8a7b5]" />
              <span>{unlocking ? "Opening..." : "Unlock Keepsake ♥"}</span>
            </button>
          </form>

          <p className="mt-5 font-handwriting text-lg text-[#8b1a2b]/80">
            December 9 · Sweet Sixteen ☾
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
};
