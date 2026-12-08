import { Transition, Variants } from "motion/react";
import { AnimationIntensity } from "../context/ConfigContext";

/**
 * Centralized Cinematic Motion System for Prachi's 16th Birthday Scrapbook.
 * Harmonizes easing curves, tactile spring physics, durations, and intensity scaling
 * across every screen, paper object, blossom, modal, and companion interaction.
 */

export const MOTION_EASE = {
  /** Smooth editorial deceleration for page & paper entrances */
  silk: [0.22, 1, 0.36, 1] as const,
  /** Crisp tactile exit easing */
  exit: [0.4, 0, 0.7, 0.2] as const,
  /** Organic gentle wave easing */
  wave: [0.37, 0, 0.63, 1] as const,
  /** Expressive unfold curve for petals, lockets, and envelopes */
  unfold: [0.16, 1, 0.3, 1] as const,
};

export const MOTION_DURATION = {
  /** Button taps, hover shifts, heart bursts, expression crossfades */
  micro: 0.24,
  /** Modals, lockets, photo zoom, paper fold transitions */
  medium: 0.52,
  /** Main scrapbook screen-to-screen transitions */
  screenEnter: 0.54,
  screenExit: 0.28,
  /** Major reveals: flower prologue branch growth, full envelope sequence, finale */
  cinematic: 1.25,
};

export const MOTION_SPRING = {
  /** Responsive spring for buttons, tabs, stickers */
  tactile: {
    type: "spring" as const,
    stiffness: 340,
    damping: 26,
    mass: 0.85,
  },
  /** Soft paper settle for modals, cards, Polaroids */
  paper: {
    type: "spring" as const,
    stiffness: 230,
    damping: 24,
    mass: 0.95,
  },
  /** Botanical organic spring for cherry-blossom petals & branch joints */
  botanical: {
    type: "spring" as const,
    stiffness: 165,
    damping: 18,
    mass: 1.05,
  },
  /** Gentle flower companion reaction blend */
  companion: {
    type: "spring" as const,
    stiffness: 190,
    damping: 17,
    mass: 0.9,
  },
};

export const TACTILE_BUTTON_MOTION = {
  hover: { y: -1.5, scale: 1.015, transition: { duration: 0.2, ease: MOTION_EASE.silk } },
  tap: { scale: 0.965, y: 0, transition: { duration: 0.12, ease: MOTION_EASE.silk } },
};

/**
 * Computes normalized motion multipliers for Full, Gentle, and Reduced modes.
 */
export function getIntensityProfile(
  intensity: AnimationIntensity,
  effectiveMotionEnabled: boolean
) {
  if (!effectiveMotionEnabled || intensity === "reduced") {
    return {
      enabled: false,
      gentle: false,
      durationScale: 0.01,
      amplitudeScale: 0,
      petalMultiplier: 0,
    };
  }
  if (intensity === "gentle") {
    return {
      enabled: true,
      gentle: true,
      durationScale: 0.85,
      amplitudeScale: 0.55,
      petalMultiplier: 0.5,
    };
  }
  return {
    enabled: true,
    gentle: false,
    durationScale: 1,
    amplitudeScale: 1,
    petalMultiplier: 1,
  };
}

/**
 * Coordinated directional scrapbook page transition variants.
 * Uses GPU-only opacity, translateX/Y, and tiny scale adjustments.
 */
export function createScreenVariants(
  intensity: AnimationIntensity,
  effectiveMotionEnabled: boolean
): Variants {
  if (!effectiveMotionEnabled || intensity === "reduced") {
    return {
      initial: { opacity: 0 },
      animate: { opacity: 1, transition: { duration: 0.18, ease: "linear" } },
      exit: { opacity: 0, transition: { duration: 0.14, ease: "linear" } },
    };
  }

  const isGentle = intensity === "gentle";
  const slideX = isGentle ? 12 : 24;
  const slideY = isGentle ? 4 : 8;
  const scaleStart = isGentle ? 0.994 : 0.986;

  return {
    initial: (direction: number) => ({
      opacity: 0,
      x: direction >= 0 ? slideX : -slideX,
      y: slideY,
      scale: scaleStart,
    }),
    animate: {
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,
      transition: {
        duration: isGentle ? 0.44 : MOTION_DURATION.screenEnter,
        ease: MOTION_EASE.silk,
      },
    },
    exit: (direction: number) => ({
      opacity: 0,
      x: direction >= 0 ? -slideX * 0.7 : slideX * 0.7,
      y: -slideY * 0.6,
      scale: scaleStart,
      transition: {
        duration: isGentle ? 0.22 : MOTION_DURATION.screenExit,
        ease: MOTION_EASE.exit,
      },
    }),
  };
}

export function getLightboxSlideVariants(reducedMotion: boolean): Variants {
  if (reducedMotion) {
    return {
      initial: { opacity: 0 },
      animate: { opacity: 1, transition: { duration: 0.16 } },
      exit: { opacity: 0, transition: { duration: 0.12 } },
    };
  }
  return {
    initial: (dir: number) => ({
      opacity: 0,
      x: dir >= 0 ? 32 : -32,
      scale: 0.97,
    }),
    animate: {
      opacity: 1,
      x: 0,
      scale: 1,
      transition: { duration: 0.34, ease: MOTION_EASE.silk } as Transition,
    },
    exit: (dir: number) => ({
      opacity: 0,
      x: dir >= 0 ? -28 : 28,
      scale: 0.97,
      transition: { duration: 0.2, ease: MOTION_EASE.exit } as Transition,
    }),
  };
}
