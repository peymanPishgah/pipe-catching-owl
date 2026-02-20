"use client";

import { useEffect, useRef } from "react";
import { useGameState, useGameDispatch, getNextPipeDelayMs } from "@/core/GameContext";
import { gameConfig } from "@/config/gameConfig";

/**
 * Handles:
 * - Fall animation (progress 0 -> 1) and TAP_TIMEOUT when pipe passes without tap
 * - Stage pause timer (3s) then countdown (3,2,1)
 * - Scheduling next pipe after resolve (with optional random delay)
 */
export function useGameLoop() {
  const state = useGameState();
  const dispatch = useGameDispatch();
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(null);

  // When a new pipe starts, set a timeout to fire TAP_TIMEOUT when fall duration ends (pipe reaches bottom)
  useEffect(() => {
    if (state.phase !== "playing" || !state.currentPipe) return;
    const durationMs = state.currentPipe.fallDurationSec * 1000;
    const t = setTimeout(() => dispatch({ type: "TAP_TIMEOUT" }), durationMs);
    return () => clearTimeout(t);
  }, [state.phase, state.currentPipe?.id, dispatch]);

  // Stage pause: after STAGE_PAUSE_MS dispatch STAGE_PAUSE_END
  useEffect(() => {
    if (state.phase !== "stage_pause") return;
    const t = setTimeout(() => dispatch({ type: "STAGE_PAUSE_END" }), gameConfig.STAGE_PAUSE_MS);
    return () => clearTimeout(t);
  }, [state.phase, dispatch]);

  // Countdown: 3, 2, 1 every second then COUNTDOWN_END
  useEffect(() => {
    if (state.phase !== "countdown" || state.countdownValue == null) return;
    if (state.countdownValue <= 0) {
      dispatch({ type: "COUNTDOWN_END" });
      return;
    }
    const t = setTimeout(() => {
      const next = state.countdownValue! - 1;
      if (next <= 0) dispatch({ type: "COUNTDOWN_END" });
      else dispatch({ type: "COUNTDOWN_TICK", value: next });
    }, 1000);
    return () => clearTimeout(t);
  }, [state.phase, state.countdownValue, dispatch]);

  // Resolving: show feedback then transition to next pipe or stage
  const RESOLVE_DISPLAY_MS = 800;
  useEffect(() => {
    if (state.phase !== "resolving") return;
    const t = setTimeout(() => dispatch({ type: "RESOLVE_END" }), RESOLVE_DISPLAY_MS);
    return () => clearTimeout(t);
  }, [state.phase, dispatch]);

  // After waiting_next_pipe: optional delay then start next pipe
  useEffect(() => {
    if (state.phase !== "waiting_next_pipe") return;
    const delay = getNextPipeDelayMs();
    timeoutRef.current = setTimeout(() => {
      const columnIndex = Math.floor(Math.random() * gameConfig.BOX_COUNT);
      dispatch({ type: "PIPE_START", columnIndex });
    }, delay);
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [state.phase, dispatch]);
}
