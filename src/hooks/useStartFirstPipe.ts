"use client";

import { useEffect } from "react";
import { useGameState, useGameDispatch } from "@/core/GameContext";
import { gameConfig } from "@/config/gameConfig";

/**
 * When game just started (playing, no current pipe), start the first pipe after a short delay.
 */
export function useStartFirstPipe() {
  const state = useGameState();
  const dispatch = useGameDispatch();

  useEffect(() => {
    if (state.phase !== "playing" || state.currentPipe != null) return;
    const columnIndex = Math.floor(Math.random() * gameConfig.BOX_COUNT);
    const t = setTimeout(() => dispatch({ type: "PIPE_START", columnIndex }), 100);
    return () => clearTimeout(t);
  }, [state.phase, state.currentPipe, dispatch]);
}
