"use client";

import { useGameState, useGameDispatch } from "@/core/GameContext";
import { unlockAudio } from "@/lib/soundManager";

export function MainMenuScreen() {
  const state = useGameState();
  const dispatch = useGameDispatch();

  const handlePlay = () => {
    unlockAudio();
    dispatch({ type: "START_GAME" });
  };

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center gap-8 bg-amber-100 px-6">
      <h1 className="text-3xl font-bold text-amber-900 md:text-4xl">Owl Games</h1>
      <p className="text-center text-lg text-amber-900/90">
        High score: <strong>{state.highScore}</strong>
      </p>
      <p className="max-w-sm text-center text-sm text-amber-900/80">
        If you make 20 mistakes, you lose.
      </p>
      <button
        type="button"
        onClick={handlePlay}
        className="rounded-xl bg-amber-500 px-10 py-4 text-xl font-semibold text-white shadow-lg transition active:scale-95 hover:bg-amber-600"
      >
        Play
      </button>
    </div>
  );
}
