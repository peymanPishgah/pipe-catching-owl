"use client";

import { GameProvider, useGameState } from "@/core/GameContext";
import { SplashScreen } from "@/screens/SplashScreen";
import { MainMenuScreen } from "@/screens/MainMenuScreen";
import { GameScreen } from "@/screens/GameScreen";
import { GameOverScreen } from "@/screens/GameOverScreen";

function AppContent() {
  const state = useGameState();

  if (state.phase === "splash") return <SplashScreen />;
  if (state.phase === "main_menu") return <MainMenuScreen />;
  if (state.phase === "game_over") return <GameOverScreen />;
  if (
    state.phase === "playing" ||
    state.phase === "stage_pause" ||
    state.phase === "countdown" ||
    state.phase === "resolving" ||
    state.phase === "waiting_next_pipe"
  ) {
    return <GameScreen />;
  }
  return <MainMenuScreen />;
}

export default function Home() {
  return (
    <GameProvider>
      <main className="min-h-screen w-full">
        <AppContent />
      </main>
    </GameProvider>
  );
}
