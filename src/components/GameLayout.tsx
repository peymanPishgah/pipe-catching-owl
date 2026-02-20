"use client";

import { useRef, useCallback, useEffect, useState } from "react";
import { useGameState, useGameDispatch } from "@/core/GameContext";
import { gameConfig } from "@/config/gameConfig";
import { playErrorSound } from "@/lib/soundManager";
import { LivesCounter } from "./LivesCounter";

const BOX_COUNT = gameConfig.BOX_COUNT;
const PIPE_HEIGHT_PERCENT = gameConfig.PIPE_HEIGHT_PERCENT;
const BOX_ROW_CENTER_PERCENT = gameConfig.BOX_ROW_CENTER_PERCENT;

/** Same as reducer: so debug color matches exactly when a tap would score */
const OVERLAP_TOLERANCE_PX = 12;
function rectsOverlap(a: DOMRect, b: DOMRect): boolean {
  return (
    a.left < b.right + OVERLAP_TOLERANCE_PX &&
    a.right > b.left - OVERLAP_TOLERANCE_PX &&
    a.top < b.bottom + OVERLAP_TOLERANCE_PX &&
    a.bottom > b.top - OVERLAP_TOLERANCE_PX
  );
}

/** Single falling pipe: mounts at top, then CSS-transitions to bottom. */
function FallingPipe({
  fallDurationSec,
  pipeRef,
  inHitZone,
}: {
  pipeId: number;
  columnIndex: number;
  fallDurationSec: number;
  pipeRef: React.RefObject<HTMLDivElement | null>;
  inHitZone: boolean;
}) {
  const [fallStarted, setFallStarted] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setFallStarted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <div
      ref={pipeRef}
      className={`absolute left-0 right-0 rounded-b-lg shadow-lg transition-colors duration-75 ${inHitZone ? "bg-green-600" : "bg-slate-700"}`}
      style={{
        height: "100%",
        transform: fallStarted ? "translateY(100vh)" : `translateY(-${PIPE_HEIGHT_PERCENT}vh)`,
        transition: fallStarted ? `transform ${fallDurationSec}s linear` : "none",
      }}
    />
  );
}

export function GameLayout() {
  const state = useGameState();
  const dispatch = useGameDispatch();
  const pipeRef = useRef<HTMLDivElement>(null);
  const boxRefs = useRef<(HTMLDivElement | null)[]>([]);
  const inputDisabledRef = useRef(false);

  const canTap =
    state.phase === "playing" &&
    state.currentPipe != null &&
    !state.currentPipe.judged &&
    !inputDisabledRef.current;

  const handleBoxTap = useCallback(
    (boxIndex: number, e: React.PointerEvent) => {
      e.preventDefault();
      if (!canTap) return;
      const pipeEl = pipeRef.current;
      const boxEl = boxRefs.current[boxIndex];
      if (!pipeEl || !boxEl) return;
      inputDisabledRef.current = true;
      // Snapshot rects immediately at tap time (don't pass live DOMRects through dispatch)
      const pr = pipeEl.getBoundingClientRect();
      const pipeRect = { left: pr.left, top: pr.top, right: pr.right, bottom: pr.bottom };
      const boxRects = boxRefs.current.map((el) => {
        const r = el?.getBoundingClientRect();
        return r ? { left: r.left, top: r.top, right: r.right, bottom: r.bottom } : null;
      });
      dispatch({ type: "TAP", boxIndex, pipeRect, boxRects });
    },
    [canTap, dispatch]
  );

  // Reset input disabled when we start a new pipe
  useEffect(() => {
    if (state.currentPipe && !state.currentPipe.judged) inputDisabledRef.current = false;
  }, [state.currentPipe?.columnIndex, state.currentPipe?.judged]);

  // Play error sound on failure
  useEffect(() => {
    if (state.feedback === "failure") playErrorSound();
  }, [state.feedback]);

  const pipeColumn = state.currentPipe?.columnIndex ?? 0;
  const [pipeInHitZone, setPipeInHitZone] = useState(false);

  // Debug: update pipe color every frame based on overlap with correct box (same logic as scoring)
  useEffect(() => {
    if (state.phase !== "playing" || !state.currentPipe || state.currentPipe.judged) {
      setPipeInHitZone(false);
      return;
    }
    const correctBoxIndex = state.currentPipe.columnIndex;
    let rafId: number;
    const tick = () => {
      const pipeEl = pipeRef.current;
      const boxEl = boxRefs.current[correctBoxIndex];
      if (pipeEl && boxEl) {
        const pipeRect = pipeEl.getBoundingClientRect();
        const boxRect = boxEl.getBoundingClientRect();
        setPipeInHitZone(rectsOverlap(pipeRect, boxRect));
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [state.phase, state.currentPipe?.id, state.currentPipe?.judged, state.currentPipe?.columnIndex]);

  const boxColor =
    state.feedback === "success"
      ? "bg-green-500"
      : state.feedback === "failure"
        ? "bg-red-500"
        : "bg-amber-400";

  return (
    <div className="relative h-screen w-full overflow-hidden bg-sky-200">
      {/* Pipes row at top (5 slots) */}
      <div
        className="absolute left-0 right-0 flex flex-row justify-around"
        style={{ top: 0, height: `${PIPE_HEIGHT_PERCENT}vh` }}
        aria-hidden
      >
        {Array.from({ length: BOX_COUNT }).map((_, i) => (
          <div
            key={i}
            className="relative w-[18%] max-w-[18vw] rounded-b-lg bg-slate-600 opacity-40"
            style={{ height: "100%" }}
          />
        ))}
      </div>

      {/* Falling pipe (single, in its column) – CSS transition for smooth fall */}
      {state.currentPipe && (
        <div
          className="absolute left-0 right-0 flex flex-row justify-around"
          style={{
            top: 0,
            height: `${PIPE_HEIGHT_PERCENT}vh`,
            pointerEvents: "none",
          }}
        >
          {Array.from({ length: BOX_COUNT }).map((_, i) => (
            <div key={i} className="relative w-[18%] max-w-[18vw]" style={{ height: "100%" }}>
              {i === pipeColumn && (
                <FallingPipe
                  key={state.currentPipe.id}
                  pipeId={state.currentPipe.id}
                  columnIndex={state.currentPipe.columnIndex}
                  fallDurationSec={state.currentPipe.fallDurationSec}
                  pipeRef={pipeRef}
                  inHitZone={pipeInHitZone}
                />
              )}
            </div>
          ))}
        </div>
      )}

      {/* Box row: same column layout as pipe row so box i aligns with pipe column i */}
      <div
        className="absolute left-0 right-0 flex flex-row justify-around"
        style={{
          top: `${BOX_ROW_CENTER_PERCENT - 4}%`,
          height: "10%",
        }}
      >
        {Array.from({ length: BOX_COUNT }).map((_, i) => (
          <button
            key={i}
            type="button"
            ref={(el) => {
              boxRefs.current[i] = el;
            }}
            onPointerDown={(e) => handleBoxTap(i, e)}
            className={`relative w-[18%] max-w-[18vw] touch-manipulation rounded-xl border-2 border-amber-800/50 transition ${boxColor} active:scale-95`}
            style={{ minWidth: 0 }}
            aria-label={`Box ${i + 1}`}
          />
        ))}
      </div>

      {/* HUD: lives and score */}
      <div className="absolute left-0 right-0 top-4 flex justify-between px-4 text-lg font-bold text-slate-800">
        <LivesCounter />
        <span className="tabular-nums">Score: {state.score}</span>
      </div>
    </div>
  );
}
