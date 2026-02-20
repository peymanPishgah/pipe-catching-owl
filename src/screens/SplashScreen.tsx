"use client";

import { useEffect } from "react";
import { useGameDispatch } from "@/core/GameContext";

const SPLASH_DURATION_MS = 2000;

export function SplashScreen() {
  const dispatch = useGameDispatch();

  useEffect(() => {
    const t = setTimeout(() => dispatch({ type: "SPLASH_END" }), SPLASH_DURATION_MS);
    return () => clearTimeout(t);
  }, [dispatch]);

  return (
    <div
      className="flex min-h-screen w-full items-center justify-center"
      style={{ backgroundColor: "#facc15" }}
    >
      <h1 className="text-4xl font-bold text-black md:text-5xl">Owl Games</h1>
    </div>
  );
}
