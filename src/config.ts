// Backward-compatible re-export of the centralized birthday configuration.
// Main source of truth: src/config/birthdayConfig.ts
export {
  DEFAULT_CONFIG as CONFIG,
  DEFAULT_CONFIG,
  validateAndMergeConfig,
  type BirthdayConfig,
  type PhotoItem,
  type PhotoMotif,
  type TimelineMemory,
} from "./config/birthdayConfig";
