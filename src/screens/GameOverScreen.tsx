"use client";

import { useGameState, useGameDispatch } from "@/core/GameContext";

export function GameOverScreen() {
  const state = useGameState();
  const dispatch = useGameDispatch();

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center gap-8 bg-red-100 px-6">
      <h1 className="text-3xl font-bold text-red-900">Game Over</h1>
      <div className="flex flex-col items-center gap-2 text-lg text-red-900/90">
        <p>
          Score: <strong>{state.score}</strong>
        </p>
        <p>
          High score: <strong>{state.highScore}</strong>
        </p>
      </div>
      <button
        type="button"
        onClick={() => dispatch({ type: "RESTART" })}
        className="rounded-xl bg-red-500 px-10 py-4 text-xl font-semibold text-white shadow-lg transition active:scale-95 hover:bg-red-600"
      >
        Restart
      </button>
    </div>
  );
}
