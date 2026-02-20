/**
 * Game entity and state types.
 * Kept separate from UI for clean architecture.
 */

export type GamePhase =
  | "splash"
  | "main_menu"
  | "playing"
  | "stage_pause"
  | "countdown"
  | "waiting_next_pipe"
  | "resolving"
  | "game_over";

export type FeedbackState = "idle" | "success" | "failure";

export interface PipeState {
  id: number;
  columnIndex: number;
  fallDurationSec: number;
  /** Whether this pipe has already been judged (tap received) */
  judged: boolean;
}

export interface GameState {
  phase: GamePhase;
  lives: number;
  score: number;
  highScore: number;
  stageIndex: number;
  pipesInCurrentStage: number;
  currentPipe: PipeState | null;
  feedback: FeedbackState;
  /** Countdown value during stage (3, 2, 1) or null */
  countdownValue: number | null;
}

export type ScreenName = "splash" | "main_menu" | "game" | "game_over";
