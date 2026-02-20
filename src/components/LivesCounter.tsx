"use client";

import { useGameState } from "@/core/GameContext";
import { useEffect, useRef, useState } from "react";

export function LivesCounter() {
  const { lives } = useGameState();
  const [animating, setAnimating] = useState(false);
  const prevLives = useRef(lives);

  useEffect(() => {
    if (lives < prevLives.current) {
      setAnimating(true);
      const t = setTimeout(() => setAnimating(false), 400);
      prevLives.current = lives;
      return () => clearTimeout(t);
    }
    prevLives.current = lives;
  }, [lives]);

  return (
    <span
      className={`tabular-nums transition-transform duration-150 ${animating ? "scale-125" : "scale-100"}`}
    >
      Lives: {lives}
    </span>
  );
}
