/**
 * Central game state reducer.
 * All gameplay transitions in one place for predictability and testability.
 */

import { gameConfig, getFallDurationForStage } from "@/config/gameConfig";
import type { GameState, GamePhase, PipeState, FeedbackState } from "@/entities/types";
import { setHighScore, getHighScore } from "@/utils/storage";
import { randomInt } from "@/utils/layout";

export const INITIAL_STATE: GameState = {
  phase: "splash",
  lives: gameConfig.INITIAL_LIVES,
  score: 0,
  highScore: typeof window !== "undefined" ? getHighScore() : 0,
  stageIndex: 0,
  pipesInCurrentStage: 0,
  currentPipe: null,
  feedback: "idle",
  countdownValue: null,
};

let nextPipeId = 0;

export type Rect = { left: number; top: number; right: number; bottom: number };

export type GameAction =
  | { type: "SPLASH_END" }
  | { type: "START_GAME" }
  | { type: "PIPE_START"; columnIndex: number }
  | { type: "TAP"; boxIndex: number; pipeRect: Rect; boxRects: (Rect | null)[] }
  | { type: "TAP_TIMEOUT" }
  | { type: "RESOLVE_END" }
  | { type: "STAGE_PAUSE_END" }
  | { type: "COUNTDOWN_TICK"; value: number }
  | { type: "COUNTDOWN_END" }
  | { type: "NEXT_PIPE_SCHEDULED" }
  | { type: "RESTART" }
  | { type: "SET_HIGH_SCORE"; score: number };

/** Tolerance so visible overlap always counts (touch, subpixel, rounding) */
const OVERLAP_TOLERANCE_PX = 12;

function rectsOverlap(a: Rect, b: Rect): boolean {
  return (
    a.left < b.right + OVERLAP_TOLERANCE_PX &&
    a.right > b.left - OVERLAP_TOLERANCE_PX &&
    a.top < b.bottom + OVERLAP_TOLERANCE_PX &&
    a.bottom > b.top - OVERLAP_TOLERANCE_PX
  );
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "SPLASH_END":
      return { ...state, phase: "main_menu" };

    case "SET_HIGH_SCORE":
      setHighScore(action.score);
      return { ...state, highScore: action.score };

    case "START_GAME":
      return {
        ...INITIAL_STATE,
        phase: "playing",
        highScore: state.highScore,
        stageIndex: 0,
        pipesInCurrentStage: 0,
        currentPipe: null,
        feedback: "idle",
        countdownValue: null,
      };

    case "PIPE_START": {
      const stageIndex = state.stageIndex;
      const fallDurationSec = getFallDurationForStage(stageIndex);
      return {
        ...state,
        phase: "playing",
        currentPipe: {
          id: ++nextPipeId,
          columnIndex: action.columnIndex,
          fallDurationSec,
          judged: false,
        },
        feedback: "idle",
      };
    }

    case "TAP": {
      if (!state.currentPipe || state.currentPipe.judged) return state;
      const { boxIndex, pipeRect, boxRects } = action;
      const correctBox = state.currentPipe.columnIndex;
      const tappedBoxRect = boxRects[boxIndex];
      const hitCorrectBox = boxIndex === correctBox;
      const overlaps = tappedBoxRect != null && rectsOverlap(pipeRect, tappedBoxRect);
      const success = hitCorrectBox && overlaps;

      const newLives = success ? state.lives : Math.max(0, state.lives - 1);
      const newScore = success ? state.score + gameConfig.SCORE_PER_HIT : state.score;
      const newHighScore = Math.max(state.highScore, newScore);
      if (newHighScore > state.highScore) setHighScore(newHighScore);

      return {
        ...state,
        currentPipe: { ...state.currentPipe, judged: true },
        feedback: success ? "success" : "failure",
        lives: newLives,
        score: newScore,
        highScore: newHighScore,
        phase: newLives === 0 ? "game_over" : "resolving",
      };
    }

    case "TAP_TIMEOUT": {
      if (!state.currentPipe || state.currentPipe.judged) return state;
      const newLives = Math.max(0, state.lives - 1);
      return {
        ...state,
        currentPipe: { ...state.currentPipe, judged: true },
        feedback: "failure",
        lives: newLives,
        phase: newLives === 0 ? "game_over" : "resolving",
      };
    }

    case "RESOLVE_END": {
      const pipesInCurrentStage = state.pipesInCurrentStage + 1;
      const pipesPerStage = gameConfig.PIPES_PER_STAGE;
      const shouldAdvanceStage = pipesInCurrentStage >= pipesPerStage;
      return {
        ...state,
        phase: shouldAdvanceStage ? "stage_pause" : "waiting_next_pipe",
        pipesInCurrentStage: shouldAdvanceStage ? 0 : pipesInCurrentStage,
        stageIndex: shouldAdvanceStage ? state.stageIndex + 1 : state.stageIndex,
        currentPipe: null,
        // Keep feedback (green/red) until next pipe starts
        countdownValue: shouldAdvanceStage ? gameConfig.STAGE_COUNTDOWN_SEC : null,
      };
    }

    case "STAGE_PAUSE_END":
      return { ...state, phase: "countdown", countdownValue: gameConfig.STAGE_COUNTDOWN_SEC };

    case "COUNTDOWN_TICK":
      return { ...state, countdownValue: action.value };

    case "COUNTDOWN_END":
      return { ...state, phase: "waiting_next_pipe", countdownValue: null };

    case "NEXT_PIPE_SCHEDULED":
      return state;

    case "RESTART":
      return {
        ...INITIAL_STATE,
        phase: "main_menu",
        highScore: state.highScore,
      };

    default:
      return state;
  }
}

/**
 * Get random delay (ms) before next pipe after success.
 */
export function getNextPipeDelayMs(): number {
  const [min, max] = gameConfig.NEXT_PIPE_DELAY_MS;
  return randomInt(min, max);
}
