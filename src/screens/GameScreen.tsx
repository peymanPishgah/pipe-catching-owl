"use client";

import { GameLayout } from "@/components/GameLayout";
import { useGameState } from "@/core/GameContext";
import { useGameLoop } from "@/hooks/useGameLoop";
import { useStartFirstPipe } from "@/hooks/useStartFirstPipe";

export function GameScreen() {
  const state = useGameState();
  useGameLoop();
  useStartFirstPipe();

  const showStageOverlay = state.phase === "stage_pause" || state.phase === "countdown";

  return (
    <>
      <GameLayout />
      {showStageOverlay && (
        <div className="fixed inset-0 z-10 flex items-center justify-center bg-black/40">
          <div className="flex h-32 w-32 items-center justify-center rounded-full bg-white/95 text-5xl font-bold text-slate-800">
            {state.phase === "countdown" && state.countdownValue != null && state.countdownValue > 0
              ? state.countdownValue
              : "\u00A0"}
          </div>
        </div>
      )}
    </>
  );
}
