import { TargetAndTransition } from "motion/react";
import { FlowerMood } from "../config/birthdayConfig";
import { MOTION_EASE, MOTION_SPRING } from "../utils/motionSystem";

/**
 * Interruptible, compositor-only reactive Motion targets for Flower Companion emotions.
 * Idle ambient sway lives on an uninterrupted outer wrapper so mood transitions
 * blend smoothly back to rest without snapping or resetting the idle cycle.
 */
export function getFlowerMoodAnimation(
  mood: FlowerMood,
  reducedMotion: boolean
): TargetAndTransition {
  if (reducedMotion) {
    return { x: 0, y: 0, rotate: 0, scale: 1 };
  }

  switch (mood) {
    case "happy":
      return {
        y: [0, -7, 0, -4, 0],
        scale: [1, 1.06, 1, 1.03, 1],
        rotate: [0, -3.5, 3.5, 0],
        transition: { duration: 0.85, ease: MOTION_EASE.silk },
      };
    case "shy":
      return {
        rotate: -8,
        y: 2,
        scale: 0.97,
        transition: MOTION_SPRING.companion,
      };
    case "surprised":
      return {
        scale: [1, 1.12, 0.97, 1.03, 1],
        y: [0, -8, 1, 0],
        rotate: [0, 5, -3, 0],
        transition: { duration: 0.56, ease: MOTION_EASE.unfold },
      };
    case "laughing":
      return {
        rotate: [0, -8, 8, -5, 5, 0],
        y: [0, -5, 0, -3, 0],
        scale: 1.03,
        transition: { duration: 0.78, ease: MOTION_EASE.wave },
      };
    case "dramatic":
      return {
        rotate: 13,
        y: 5,
        scale: 0.95,
        transition: { ...MOTION_SPRING.companion, damping: 14 },
      };
    case "excited":
      return {
        rotate: [0, -9, 10, -4, 0],
        scale: [1, 1.11, 1.04, 1],
        y: [0, -9, -2, 0],
        transition: { duration: 0.88, ease: MOTION_EASE.unfold },
      };
    case "sleeping":
      return {
        rotate: -3,
        y: 2,
        scale: 0.94,
        transition: { duration: 1.1, ease: MOTION_EASE.wave },
      };
    case "emotional":
      return {
        scale: 1.06,
        y: -3,
        rotate: 2,
        transition: { duration: 0.9, ease: MOTION_EASE.silk },
      };
    case "idle":
    default:
      return {
        rotate: 0,
        y: 0,
        scale: 1,
        transition: MOTION_SPRING.companion,
      };
  }
}
