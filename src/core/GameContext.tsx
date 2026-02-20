"use client";

import {
  createContext,
  useCallback,
  useContext,
  useReducer,
  type ReactNode,
} from "react";
import { gameReducer, INITIAL_STATE, getNextPipeDelayMs } from "./gameReducer";
import type { GameState, GameAction } from "@/entities/types";
import { playErrorSound } from "@/lib/soundManager";

const GameStateContext = createContext<GameState | null>(null);
const GameDispatchContext = createContext<React.Dispatch<GameAction> | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, INITIAL_STATE);

  return (
    <GameStateContext.Provider value={state}>
      <GameDispatchContext.Provider value={dispatch}>
        {children}
      </GameDispatchContext.Provider>
    </GameStateContext.Provider>
  );
}

export function useGameState(): GameState {
  const ctx = useContext(GameStateContext);
  if (!ctx) throw new Error("useGameState must be used inside GameProvider");
  return ctx;
}

export function useGameDispatch(): React.Dispatch<GameAction> {
  const ctx = useContext(GameDispatchContext);
  if (!ctx) throw new Error("useGameDispatch must be used inside GameProvider");
  return ctx;
}

/** Play error sound when feedback is failure (called from UI effect) */
export function usePlayErrorOnFailure(): void {
  const state = useGameState();
  const dispatch = useGameDispatch();
  if (state.feedback === "failure") {
    playErrorSound();
    // Don't re-trigger; RESOLVE_END will clear feedback
  }
}

export { getNextPipeDelayMs };
