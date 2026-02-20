import { gameConfig } from "@/config/gameConfig";

const KEY = gameConfig.HIGH_SCORE_STORAGE_KEY;

export function getHighScore(): number {
  if (typeof window === "undefined") return 0;
  try {
    const v = localStorage.getItem(KEY);
    return v != null ? Math.max(0, parseInt(v, 10)) : 0;
  } catch {
    return 0;
  }
}

export function setHighScore(score: number): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(KEY, String(Math.max(0, score)));
  } catch {
    // ignore
  }
}
