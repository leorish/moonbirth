import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Droplets,
  Heart,
  Sparkles,
  FastForward,
  ChevronRight,
  Music,
} from "lucide-react";
import { FlowerBudSurprise } from "../../config/birthdayConfig";
import { useBirthdayConfig } from "../../context/ConfigContext";
import { useFlowerCompanion } from "../../context/FlowerCompanionProvider";
import { audioEngine, triggerGentleHaptic } from "../../utils/audioEngine";
import { MOTION_EASE, MOTION_SPRING } from "../../utils/motionSystem";
import { MagicalBloomingBranch } from "../MagicalBloomingBranch";
import { InteractiveButterfly } from "../ExtrasWidgets";
import { MusicControlPopover, useAudioSnapshot } from "../MusicControlPopover";
import { PaperButton, ScrapbookPhoto } from "../ScrapbookPrimitives";
import { SilverLocketCoverSvg } from "../SvgIllustrations";

interface PrologueBranchStageProps {
  onEnterScrapbook: () => void;
}

type IntroStep =
  | "arriving"
  | "greeting"
  | "yesIntro"
  | "suspicious"
  | "twin"
  | "bloomGame";

const AMBIENT_GOLDEN_LIGHTS = [
  { top: "14%", left: "10%", size: 4, delay: 0.1, duration: 3.2 },
  { top: "22%", left: "24%", size: 3, delay: 0.9, duration: 4.1 },
  { top: "12%", left: "76%", size: 4, delay: 0.4, duration: 3.6 },
  { top: "28%", left: "88%", size: 3, delay: 1.5, duration: 3.9 },
  { top: "42%", left: "8%", size: 3, delay: 1.1, duration: 4.4 },
  { top: "58%", left: "16%", size: 4, delay: 0.6, duration: 3.4 },
  { top: "64%", left: "92%", size: 3, delay: 1.8, duration: 4.2 },
  { top: "76%", left: "28%", size: 3, delay: 0.3, duration: 3.8 },
  { top: "82%", left: "78%", size: 4, delay: 1.2, duration: 3.5 },
  { top: "36%", left: "52%", size: 3, delay: 0.8, duration: 4.0 },
  { top: "88%", left: "48%", size: 3, delay: 1.6, duration: 3.7 },
  { top: "18%", left: "58%", size: 3, delay: 0.5, duration: 4.3 },
];

const PROLOGUE_COMPLIMENT_CHOICES = [
  {
    label: "You're very pretty.",
    reply: "STOPPP. Wait till I tell my leaves about this! ✨",
  },
  {
    label: "You're such a drama queen.",
    reply: "Excuse you, I am a botanical lead actress. And yes, thank you. 🌸",
  },
  {
    label: "Prachi is prettier.",
    reply: "Obviously. I'm not even going to compete.",
  },
];

export const PrologueBranchStage: React.FC<PrologueBranchStageProps> = ({
  onEnterScrapbook,
}) => {
  const {
    config,
    progress,
    markIntroCompleted,
    markBudOpened,
    markBloomGameAction,
    effectiveMotionEnabled,
    animationIntensity,
  } = useBirthdayConfig();
  const { triggerFlowerReaction } = useFlowerCompanion();
  const audioSnap = useAudioSnapshot();
  const isGentle = animationIntensity === "gentle";

  const [step, setStep] = useState<IntroStep>("arriving");
  const [branchSpeech, setBranchSpeech] = useState<string>(
    "Psst... I think someone special just arrived."
  );
  const [subSpeech, setSubSpeech] = useState<string | null>(
    "Watch closely as the branch begins to grow..."
  );
  const [activeBudIdx, setActiveBudIdx] = useState<number | null>(null);
  const [activeSurprise, setActiveSurprise] = useState<FlowerBudSurprise | null>(null);

  // Branch reaction flags
  const [isWatering, setIsWatering] = useState(false);
  const [isTickled, setIsTickled] = useState(false);
  const [isConfusedTilt, setIsConfusedTilt] = useState(false);
  const [isHappyBounce, setIsHappyBounce] = useState(false);
  const [growthScale, setGrowthScale] = useState(1);

  const [complimentDrawerOpen, setComplimentDrawerOpen] = useState(false);
  const [tickleCount, setTickleCount] = useState(0);
  const [envelopeUnfolding, setEnvelopeUnfolding] = useState(false);
  const timersRef = useRef<number[]>([]);

  const scheduleTimeout = (cb: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      cb();
    }, ms);
    timersRef.current.push(id);
    return id;
  };

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  // Step 1 -> Step 2 transition: tiny blossom opens and asks "Wait... are you Prachi?"
  const advanceToRecognition = () => {
    setStep((prev) => {
      if (prev !== "arriving") return prev;
      setBranchSpeech(`Wait... are you ${config.girlName}? 👀`);
      setSubSpeech("A tiny blossom just opened to peek at you.");
      return "greeting";
    });
  };

  useEffect(() => {
    if (step !== "arriving") return;
    const delay = effectiveMotionEnabled ? 950 : 220;
    const timer = window.setTimeout(advanceToRecognition, delay);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, effectiveMotionEnabled]);

  const bloomSomeUnopenedBuds = (count: number) => {
    const unopened = Array.from({ length: 16 }, (_, i) => i).filter(
      (i) => !progress.openedBudIds.includes(i)
    );
    const toOpen = unopened.slice(0, count);
    toOpen.forEach((idx) => markBudOpened(idx));
    if (toOpen.length > 0) {
      const last = toOpen[toOpen.length - 1];
      setActiveBudIdx(last);
      setActiveSurprise(config.flowerBloomMessages[last] || null);
    }
  };

  const handleEnterWithMusic = async () => {
    triggerGentleHaptic(14);
    const started = await audioEngine.enterWithMusic();
    if (started) {
      triggerFlowerReaction("WEBSITE_OPENED", {
        text: "Okay... this sounds magical. 🌸",
        mood: "happy",
        force: true,
      });
    }
  };

  const handleEnterQuietly = () => {
    triggerGentleHaptic(8);
    audioEngine.enterQuietly();
  };

  const handleEnterScrapbook = () => {
    if (envelopeUnfolding) return;
    triggerGentleHaptic(18);
    audioEngine.playBloomSound();
    markIntroCompleted();

    if (!effectiveMotionEnabled) {
      onEnterScrapbook();
      triggerFlowerReaction("WEBSITE_OPENED", { force: true });
      return;
    }

    setEnvelopeUnfolding(true);
    scheduleTimeout(() => {
      onEnterScrapbook();
      triggerFlowerReaction("WEBSITE_OPENED", { force: true });
    }, 560);
  };

  const handleSkipIntro = () => {
    triggerGentleHaptic(10);
    // Preserves her music preference (continues music if enabled, stays quiet if quiet)
    markIntroCompleted();
    onEnterScrapbook();
  };

  const handleYesPrachi = () => {
    triggerGentleHaptic(14);
    audioEngine.startBackground(config.bgMusic);
    audioEngine.playBloomSound();
    setIsHappyBounce(true);
    scheduleTimeout(() => setIsHappyBounce(false), 750);

    bloomSomeUnopenedBuds(1);
    setBranchSpeech("FINALLYYYY! I've been waiting for the birthday girl.");
    setSubSpeech(
      "Do you know how hard it is to stay this pretty while waiting? Anyway... I made something special for you."
    );
    setStep("yesIntro");
  };

  const handleEnterBloomGame = () => {
    triggerGentleHaptic(12);
    audioEngine.startBackground(config.bgMusic);
    audioEngine.playSparkleSound();
    setBranchSpeech("Okay, tiny problem... I'm not fully bloomed yet. Will you help me?");
    setSubSpeech(
      "Use Water Me, Compliment Me, or Tickle Me — or tap any of the 16 buds on my branch!"
    );
    setStep("bloomGame");
  };

  const handleNoPrachi = () => {
    triggerGentleHaptic(8);
    audioEngine.startBackground(config.bgMusic);
    setIsConfusedTilt(true);
    scheduleTimeout(() => setIsConfusedTilt(false), 900);
    setBranchSpeech("Excuse me? I literally rehearsed this introduction.");
    setSubSpeech(`Are you sure you're not ${config.girlName}?`);
    setStep("suspicious");
  };

  const handleTwinChoice = () => {
    triggerGentleHaptic(10);
    setBranchSpeech(
      "Oh, interesting... Does your twin also have a birthday universe waiting for her?"
    );
    setSubSpeech("Spoiler: 16 birthday surprises are waiting right here.");
    setStep("twin");
  };

  const handleWaterMe = () => {
    triggerGentleHaptic(14);
    audioEngine.playWaterDropletSound();
    markBloomGameAction("water");
    setComplimentDrawerOpen(false);

    setIsWatering(true);
    setGrowthScale((s) => Math.min(1.06, s + 0.03));
    bloomSomeUnopenedBuds(3);
    setBranchSpeech("OH WOW. I feel expensive now.");
    setSubSpeech("Tap any of my 16 cherry-blossom buds to unlock their surprises!");

    scheduleTimeout(() => {
      setIsWatering(false);
    }, 1150);
  };

  const handleSelectCompliment = (idx: number) => {
    triggerGentleHaptic(12);
    audioEngine.playBloomSound();
    markBloomGameAction("compliment");
    const chosen = PROLOGUE_COMPLIMENT_CHOICES[idx] || PROLOGUE_COMPLIMENT_CHOICES[0];
    setIsHappyBounce(true);
    scheduleTimeout(() => setIsHappyBounce(false), 750);
    bloomSomeUnopenedBuds(2);
    setBranchSpeech(chosen.reply);
    setSubSpeech("Two more blossoms just opened because of that!");
    setComplimentDrawerOpen(false);
  };

  const handleTickle = () => {
    triggerGentleHaptic(12);
    audioEngine.playSparkleSound();
    markBloomGameAction("tickle");
    setComplimentDrawerOpen(false);

    const next = tickleCount + 1;
    setTickleCount(next);
    setIsTickled(true);
    scheduleTimeout(() => setIsTickled(false), 620);

    if (next === 1) {
      setBranchSpeech("STOPPP! I'm ticklish!");
      setSubSpeech("Careful, these petals are designer.");
      bloomSomeUnopenedBuds(1);
    } else if (next === 2) {
      setBranchSpeech("Okay fine... maybe once more.");
      setSubSpeech(null);
    } else {
      setBranchSpeech("You're enjoying this way too much. 😂");
      setSubSpeech("Try tapping the pink buds directly on my branch too!");
    }
  };

  const handleTapBud = (idx: number) => {
    triggerGentleHaptic(12);
    const alreadyOpen = progress.openedBudIds.includes(idx);

    if (!alreadyOpen) {
      audioEngine.playBloomSound();
      markBudOpened(idx);
    } else {
      audioEngine.playSparkleSound();
    }

    if (
      step === "arriving" ||
      step === "greeting" ||
      step === "yesIntro" ||
      step === "suspicious" ||
      step === "twin"
    ) {
      setStep("bloomGame");
    }

    setActiveBudIdx(idx);
    const surprise = config.flowerBloomMessages[idx] || null;
    setActiveSurprise(surprise);

    const nextCount = alreadyOpen
      ? progress.openedBudIds.length
      : progress.openedBudIds.length + 1;

    if (alreadyOpen) {
      setBranchSpeech("Hehe, replaying that blossom memory for you!");
    } else if (nextCount === 16) {
      setBranchSpeech("ALL 16 BLOSSOMS OPENED! Look at the heart silhouette! 🤍");
      setSubSpeech("Your wax-sealed birthday surprise is ready below.");
    } else if (nextCount >= 6) {
      setBranchSpeech("Look at my branches forming a heart for you! ✨");
      setSubSpeech(`${nextCount} of 16 blossoms bloomed — tap more or open your surprise!`);
    } else {
      setBranchSpeech(`Blossom #${idx + 1} bloomed just for you!`);
      setSubSpeech(`${nextCount} of 16 buds opened so far.`);
    }
  };

  const bloomCount = progress.openedBudIds.length;
  const readyForEnvelope =
    bloomCount >= 1 ||
    progress.bloomGameActions.length >= 1 ||
    step === "bloomGame" ||
    step === "yesIntro";

  return (
    <div
      className="relative min-h-[100dvh] w-full flex flex-col items-center justify-between px-4 sm:px-8 pt-4 pb-8 overflow-x-hidden"
      style={{
        background:
          "radial-gradient(circle at 50% 42%, #2a0a14 0%, #18090f 55%, #090608 100%)",
      }}
    >
      {/* Step 1: Tiny Golden Lights Ambient Starlight Backdrop */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        {(isGentle ? AMBIENT_GOLDEN_LIGHTS.slice(0, 7) : AMBIENT_GOLDEN_LIGHTS).map((light, i) => (
          <motion.span
            key={i}
            style={{
              top: light.top,
              left: light.left,
              width: `${light.size}px`,
              height: `${light.size}px`,
            }}
            animate={
              effectiveMotionEnabled
                ? {
                    opacity: isGentle ? [0.25, 0.7, 0.25] : [0.2, 0.92, 0.2],
                    scale: isGentle ? [0.92, 1.15, 0.92] : [0.85, 1.3, 0.85],
                  }
                : { opacity: 0.55 }
            }
            transition={{
              duration: light.duration,
              repeat: Infinity,
              delay: light.delay,
              ease: MOTION_EASE.wave,
            }}
            className="absolute rounded-full bg-[#f4d58d] shadow-[0_0_10px_rgba(244,213,141,0.75)]"
          />
        ))}
      </div>
      {/* Top Bar: Botanical Header & Discovery Counter + Audio Toggle + Always-Visible Skip Intro */}
      <header className="relative z-30 w-full max-w-5xl flex items-start sm:items-center justify-between gap-3">
        <div className="text-left">
          <h1 className="font-handwriting text-2xl sm:text-3xl text-[#f3e6e0] leading-none">
            A Little Flower Was Waiting for You
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 font-typewriter text-xs text-[#e8dcc4]/85 tracking-wide">
            <span className="italic text-[#e8a7b5]">Prunus serrulata · Sakura</span>
            <span aria-hidden="true" className="text-[#c9a45c]">
              ·
            </span>
            <span className="tabular-nums text-[#f3e6e0]">
              Flowers discovered: {bloomCount} / 16
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <MusicControlPopover
            onMutedReaction={() =>
              triggerFlowerReaction("FLOWER_TAPPED", {
                text: "Shhh... enjoying the silence too.",
                mood: "shy",
              })
            }
          />

          <button
            type="button"
            onClick={handleSkipIntro}
            aria-label="Skip Intro and open Birthday Card"
            className="min-h-[44px] px-4 py-2 rounded-full bg-[#1a060b]/85 border border-[#c9a45c]/60 text-[#f3e6e0] hover:text-[#e8a7b5] hover:border-[#e8a7b5] font-typewriter text-xs flex items-center gap-1.5 shadow-lg cursor-pointer transition-colors"
          >
            <span>Skip Intro</span>
            <FastForward className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Tasteful Opening Audio Choice: "Enter With Music ♡" / "Enter Quietly" */}
      <AnimatePresence>
        {!audioSnap.hasChosenOpeningAudio && (
          <motion.div
            initial={effectiveMotionEnabled ? { opacity: 0, y: -10 } : { opacity: 1 }}
            animate={{ opacity: 1, y: 0 }}
            exit={effectiveMotionEnabled ? { opacity: 0, y: -8 } : { opacity: 0 }}
            transition={{ duration: 0.4, ease: MOTION_EASE.silk }}
            className="relative z-20 mt-3 w-full max-w-xl"
          >
            <div className="paper-surface px-4 py-3 sm:px-5 sm:py-3.5 border border-[#c9a45c] shadow-[0_14px_34px_rgba(0,0,0,0.58)] flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-center sm:text-left">
                <Music className="w-4 h-4 text-[#8b1a2b] shrink-0 hidden sm:block" />
                <div>
                  <p className="font-serif-italic text-sm text-[#5c0f1e] leading-snug">
                    Best experienced with our soundtrack
                  </p>
                  <p className="font-typewriter text-[10px] text-[#6b3f2c]">
                    Say Yes to Heaven · Lana Del Rey
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleEnterWithMusic}
                  className="min-h-[40px] px-4 py-1.5 rounded-xs bg-[#5c0f1e] hover:bg-[#8b1a2b] border border-[#c9a45c] text-[#f3e6e0] font-typewriter text-xs tracking-wide shadow-md cursor-pointer transition-colors"
                >
                  Enter With Music ♡
                </button>
                <button
                  type="button"
                  onClick={handleEnterQuietly}
                  className="min-h-[40px] px-3 py-1.5 rounded-xs bg-[#efe2c8] hover:bg-[#e5d2b0] border border-[#b89f76] text-[#5c0f1e] font-typewriter text-xs cursor-pointer transition-colors"
                >
                  Enter Quietly
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Stage */}
      <div className="relative z-10 w-full max-w-5xl flex-1 flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-10 my-3">
        {/* Left/Center: Signature Interactive Cherry-Blossom Branch */}
        <div className="relative w-full max-w-[440px] flex flex-col items-center">
          {/* Interactive Sparkle Butterfly hovering gently near branch */}
          <InteractiveButterfly />

          <MagicalBloomingBranch
            openedBudIds={progress.openedBudIds}
            activeBudIndex={activeBudIdx}
            wakingBudIndex={step !== "arriving" ? 15 : null}
            animateGrowth={true}
            isInvitationReady={readyForEnvelope}
            isTransitioning={envelopeUnfolding}
            isWatering={isWatering}
            isTickled={isTickled}
            isConfusedTilt={isConfusedTilt}
            isHappyBounce={isHappyBounce}
            growthScale={growthScale}
            reducedMotion={!effectiveMotionEnabled}
            gentleMotion={isGentle}
            onTapBud={handleTapBud}
            onTapBranchStem={step === "bloomGame" ? handleTickle : undefined}
            className="w-full max-w-[380px] sm:max-w-[430px]"
          />

          {/* Compact Accessible Bud Selector Row (works seamlessly with keyboard or quick mobile taps) */}
          <div className="mt-1 w-full max-w-md bg-[#16050a]/80 border border-[#c9a45c]/35 rounded-xl p-2.5">
            <p className="font-typewriter text-[11px] text-[#e8dcc4]/85 text-center mb-2">
              Tap any flower bud on the branch — or pick a number ({bloomCount}/16):
            </p>
            <div className="grid grid-cols-8 gap-1.5">
              {Array.from({ length: 16 }).map((_, idx) => {
                const isOpen = progress.openedBudIds.includes(idx);
                const isSelected = activeBudIdx === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleTapBud(idx)}
                    aria-label={`Open flower bud ${idx + 1}`}
                    className={`min-h-[34px] rounded-sm font-typewriter text-[11px] tabular-nums transition-all cursor-pointer border ${
                      isSelected
                        ? "bg-[#c9a45c] text-[#240a0e] border-[#f3e6e0] font-bold scale-105"
                        : isOpen
                        ? "bg-[#8b1a2b]/80 text-[#f3e6e0] border-[#e8a7b5]/60"
                        : "bg-[#260911] text-[#e8dcc4]/80 border-[#c9a45c]/30 hover:border-[#e8a7b5]"
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Handwritten Greeting / Dialogue Bubble + Help Me Bloom + Surprise Card */}
        <div className="w-full max-w-md flex flex-col items-center lg:items-start gap-4">
          {/* Animated Branch Speech Card */}
          <motion.div
            key={branchSpeech}
            initial={effectiveMotionEnabled ? { opacity: 0, y: 8 } : { opacity: 0.7 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: effectiveMotionEnabled ? 0.28 : 0.12, ease: MOTION_EASE.silk }}
            className="w-full paper-surface rounded-xl border-2 border-[#c9a45c] p-5 shadow-[0_18px_40px_rgba(0,0,0,0.7)] text-center lg:text-left"
          >
            <p className="font-handwriting text-2xl sm:text-3xl leading-snug text-[#5c0f1e]">
              {branchSpeech}
            </p>
            {subSpeech && (
              <p className="font-typewriter text-xs sm:text-sm text-[#8b1a2b] mt-2 leading-relaxed">
                {subSpeech}
              </p>
            )}

            {/* STEP 1: Initial Arrival Tap-to-Peek */}
            {step === "arriving" && (
              <div className="mt-4 flex items-center justify-center lg:justify-start">
                <PaperButton onClick={advanceToRecognition} variant="cream">
                  <span>Peek closer</span>
                </PaperButton>
              </div>
            )}

            {/* STEP 2: Recognition Choices */}
            {step === "greeting" && (
              <div className="mt-4 flex flex-wrap items-center justify-center lg:justify-start gap-3">
                <PaperButton onClick={handleYesPrachi} variant="crimson">
                  <span>Yes, that&apos;s me.</span>
                </PaperButton>
                <PaperButton onClick={handleNoPrachi} variant="cream">
                  <span>Nope, wrong person.</span>
                </PaperButton>
              </div>
            )}

            {/* STEP 1a: Excited Birthday Girl Reveal -> Show me! */}
            {step === "yesIntro" && (
              <div className="mt-4 flex flex-wrap items-center justify-center lg:justify-start gap-3">
                <PaperButton onClick={handleEnterBloomGame} variant="crimson">
                  <span>Show me!</span>
                </PaperButton>
              </div>
            )}

            {/* STEP 1b: Suspicious Branch */}
            {step === "suspicious" && (
              <div className="mt-4 flex flex-wrap items-center justify-center lg:justify-start gap-3">
                <PaperButton onClick={handleYesPrachi} variant="crimson">
                  <span>Okay fine, it&apos;s me.</span>
                </PaperButton>
                <PaperButton onClick={handleTwinChoice} variant="cream">
                  <span>I&apos;m her secret twin.</span>
                </PaperButton>
              </div>
            )}

            {/* STEP 1c: Twin Reply (Never traps user) */}
            {step === "twin" && (
              <div className="mt-4 flex flex-wrap items-center justify-center lg:justify-start gap-3">
                <PaperButton onClick={handleEnterBloomGame} variant="crimson">
                  <span>Show me!</span>
                </PaperButton>
              </div>
            )}

            {/* STEP 2: Help Me Bloom Mini-Game */}
            {step === "bloomGame" && (
              <div className="mt-4 space-y-3">
                <p className="font-typewriter text-[11px] uppercase tracking-wider text-[#8b1a2b]/80">
                  Help Me Bloom · Interactive Branch
                </p>
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
                  <button
                    type="button"
                    onClick={handleWaterMe}
                    className="min-h-[42px] px-3.5 py-2 rounded-sm bg-[#fffaf0] hover:bg-[#8b1a2b] text-[#3b1219] hover:text-[#f3e6e0] border border-[#b89f76] font-typewriter text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Droplets className="w-3.5 h-3.5" />
                    <span>Water Me</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setComplimentDrawerOpen((o) => !o)}
                    className="min-h-[42px] px-3.5 py-2 rounded-sm bg-[#fffaf0] hover:bg-[#8b1a2b] text-[#3b1219] hover:text-[#f3e6e0] border border-[#b89f76] font-typewriter text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Compliment Me</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleTickle}
                    className="min-h-[42px] px-3.5 py-2 rounded-sm bg-[#fffaf0] hover:bg-[#8b1a2b] text-[#3b1219] hover:text-[#f3e6e0] border border-[#b89f76] font-typewriter text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Heart className="w-3.5 h-3.5" />
                    <span>Tickle Me</span>
                  </button>
                </div>

                {/* Compliment Me Choices */}
                <AnimatePresence>
                  {complimentDrawerOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.25, ease: MOTION_EASE.silk }}
                      className="space-y-1.5 pt-2 border-t border-[#8b1a2b]/20 overflow-hidden"
                    >
                      {PROLOGUE_COMPLIMENT_CHOICES.map((opt, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleSelectCompliment(idx)}
                          className="w-full min-h-[40px] text-left px-3 py-1.5 rounded-sm bg-[#f5ebda] hover:bg-[#8b1a2b] text-[#3b1219] hover:text-[#f3e6e0] border border-[#c9a45c] font-typewriter text-xs cursor-pointer transition-colors"
                        >
                          &ldquo;{opt.label}&rdquo;
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </motion.div>

          {/* Discovered Bud Surprise Card */}
          <AnimatePresence mode="wait">
            {activeSurprise && (
              <motion.div
                key={activeSurprise.id}
                initial={effectiveMotionEnabled ? { opacity: 0, y: 8, scale: 0.96 } : { opacity: 1 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, transition: { duration: 0.16, ease: MOTION_EASE.exit } }}
                transition={MOTION_SPRING.paper}
                className="w-full bg-[#24080e]/92 border border-[#c9a45c]/75 rounded-xl p-4 shadow-xl text-left"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-typewriter text-xs text-[#c9a45c]">
                    {activeSurprise.title}
                  </span>
                  <span className="font-typewriter text-[11px] text-[#e8a7b5]">
                    {bloomCount} / 16
                  </span>
                </div>

                <p className="font-handwriting text-xl sm:text-2xl text-[#f3e6e0] leading-snug">
                  {activeSurprise.message}
                </p>

                {activeSurprise.detail && (
                  <p className="font-typewriter text-xs text-[#e8dcc4]/80 mt-1">
                    {activeSurprise.detail}
                  </p>
                )}

                {activeSurprise.type === "photo" && config.photos[0] && (
                  <div className="mt-3 max-w-[140px] bg-[#f4ead7] p-1.5 pb-2 border border-[#cbb692] -rotate-2">
                    <ScrapbookPhoto photo={config.photos[0]} aspectClass="aspect-square" />
                  </div>
                )}

                {activeSurprise.type === "locket" && (
                  <div className="mt-2 flex items-center gap-3">
                    <motion.div
                      animate={effectiveMotionEnabled ? { rotateY: [0, 360] } : undefined}
                      transition={{ duration: 2.6, repeat: Infinity, ease: "linear" }}
                      className="w-12 h-12"
                    >
                      <SilverLocketCoverSvg className="w-full h-full" />
                    </motion.div>
                    <span className="font-typewriter text-xs text-[#e8a7b5]">
                      Waiting for you on Page 3!
                    </span>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Step 5: Floating Wax-Sealed Birthday Invitation with Unfolding Branch Accents */}
          {readyForEnvelope && (
            <motion.button
              type="button"
              onClick={handleEnterScrapbook}
              initial={effectiveMotionEnabled ? { opacity: 0, y: 12 } : { opacity: 1 }}
              animate={
                envelopeUnfolding
                  ? { scale: 1.06, opacity: 0 }
                  : { opacity: 1, y: 0 }
              }
              transition={{ duration: 0.4, ease: MOTION_EASE.silk }}
              whileTap={{ scale: 0.975 }}
              aria-label={`Open birthday envelope: For ${config.girlName}. Open Your Birthday Surprise.`}
              className="w-full text-left cursor-pointer group focus:outline-none"
            >
              <motion.div
                animate={
                  effectiveMotionEnabled && !envelopeUnfolding
                    ? { y: isGentle ? [0, -2.5, 0] : [0, -4, 0] }
                    : undefined
                }
                transition={{ duration: 4.4, repeat: Infinity, ease: MOTION_EASE.wave }}
                whileHover={effectiveMotionEnabled ? { scale: 1.02 } : undefined}
                className="relative overflow-hidden w-full paper-surface border-2 border-[#c9a45c] rounded-sm p-4 shadow-[0_20px_44px_rgba(0,0,0,0.72)] flex items-center justify-between gap-3"
              >
                {/* Soft golden sheen sweep */}
                {effectiveMotionEnabled && (
                  <motion.span
                    aria-hidden="true"
                    animate={{ x: ["-120%", "220%"] }}
                    transition={{ duration: 3.4, repeat: Infinity, repeatDelay: 2.8, ease: MOTION_EASE.silk }}
                    className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#f4d58d]/30 to-transparent -skew-x-12"
                  />
                )}
                <div className="relative flex items-center gap-3 text-left">
                  <div className="w-11 h-11 rounded-full bg-[#8b1a2b] border-2 border-[#c9a45c] text-[#f3e6e0] flex items-center justify-center shrink-0 shadow-[0_0_16px_rgba(201,164,92,0.5)] group-hover:scale-110 transition-transform">
                    ♥
                  </div>
                  <div>
                    <p className="font-handwriting text-2xl sm:text-3xl text-[#5c0f1e] leading-none">
                      For {config.girlName} 🤍
                    </p>
                    <p className="font-typewriter text-xs text-[#8b1a2b] mt-1 font-semibold">
                      Open Your Birthday Surprise
                    </p>
                  </div>
                </div>
                <ChevronRight className="relative w-5 h-5 text-[#8b1a2b] shrink-0" />
              </motion.div>
            </motion.button>
          )}
        </div>
      </div>
    </div>
  );
};

