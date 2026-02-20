/**
 * Central game configuration.
 * All layout and difficulty values in one place for easy tuning and future extensibility.
 */

export const gameConfig = {
  /** Number of touchable input boxes (and pipe columns) */
  BOX_COUNT: 5,

  /** Screen height is divided into this many equal parts for layout reference */
  LAYOUT_QUARTERS: 4,

  /** Vertical position of boxes: center of box row as percentage of screen height (0-100) */
  BOX_ROW_CENTER_PERCENT: 75,

  /** Vertical band for box row: from this % to BOX_ROW_END_PERCENT */
  BOX_ROW_START_PERCENT: 70,
  BOX_ROW_END_PERCENT: 80,

  /** Pipe visual height as percentage of viewport height */
  PIPE_HEIGHT_PERCENT: 12,

  /** Pipe width as percentage of viewport width (per pipe, 5 pipes share 100%) */
  PIPE_WIDTH_PERCENT: 18,

  /** Fall duration in seconds for the first stage */
  INITIAL_FALL_DURATION_SEC: 2.2,

  /** After each stage, fall duration is divided by this factor (exponential difficulty) */
  SPEED_MULTIPLIER_PER_STAGE: 1.08,

  /** Pipes per stage before advancing */
  PIPES_PER_STAGE: 5,

  /** Pause duration (ms) after each stage before countdown */
  STAGE_PAUSE_MS: 3000,

  /** Countdown steps (e.g. 3, 2, 1) in seconds */
  STAGE_COUNTDOWN_SEC: 3,

  /** Random delay range (ms) before next pipe after success: [min, max] */
  NEXT_PIPE_DELAY_MS: [0, 2000] as [number, number],

  /** Starting lives */
  INITIAL_LIVES: 20,

  /** Points per successful hit */
  SCORE_PER_HIT: 1,

  /** LocalStorage key for high score */
  HIGH_SCORE_STORAGE_KEY: "owl_games_high_score",
} as const;

export type GameConfig = typeof gameConfig;

/**
 * Get fall duration in seconds for a given stage index (0-based).
 * Device-independent: same perceived speed regardless of screen size.
 */
export function getFallDurationForStage(stageIndex: number): number {
  const { INITIAL_FALL_DURATION_SEC, SPEED_MULTIPLIER_PER_STAGE } = gameConfig;
  return INITIAL_FALL_DURATION_SEC / Math.pow(SPEED_MULTIPLIER_PER_STAGE, stageIndex);
}
