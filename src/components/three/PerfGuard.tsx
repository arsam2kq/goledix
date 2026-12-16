"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useScene } from "@/store/useScene";

/**
 * Watches the real frame rate for the first seconds of the session and drops
 * the scene to its lighter preset when the device cannot hold a smooth frame.
 */
export function PerfGuard() {
  const frames = useRef(0);
  const startedAt = useRef(0);
  const lastCheck = useRef(0);
  const upgraded = useRef(false);

  useFrame((state) => {
    if (!startedAt.current) startedAt.current = state.clock.elapsedTime;
    frames.current += 1;
    const elapsed = state.clock.elapsedTime - startedAt.current;
    if (elapsed < 2.6 || state.clock.elapsedTime - lastCheck.current < 4) return;

    const fps = frames.current / elapsed;
    frames.current = 0;
    startedAt.current = state.clock.elapsedTime;
    lastCheck.current = state.clock.elapsedTime;

    const { quality, setQuality } = useScene.getState();
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const small = window.matchMedia("(max-width: 900px)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (quality === "low" && !upgraded.current && fps > 56 && !coarse && !small && !reduced) {
      upgraded.current = true;
      setQuality("high");
      return;
    }
    if (quality === "high" && fps < 38) setQuality("low");
  });

  return null;
}
