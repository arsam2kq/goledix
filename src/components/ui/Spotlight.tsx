"use client";

import { useEffect, useRef } from "react";

/**
 * Cursor-following light wash for glass/panel cards. Renders an overlay
 * element that tracks the pointer inside its parent card via CSS variables.
 */
export function Spotlight() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = ref.current;
    const host = node?.parentElement;
    if (!node || !host) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let pending: { x: number; y: number } | null = null;

    const apply = () => {
      frame = 0;
      if (!pending) return;
      host.style.setProperty("--mx", `${pending.x}px`);
      host.style.setProperty("--my", `${pending.y}px`);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const rect = host.getBoundingClientRect();
      pending = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      host.style.setProperty("--spot", "1");
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const onLeave = () => host.style.setProperty("--spot", "0");

    host.addEventListener("pointermove", onMove, { passive: true });
    host.addEventListener("pointerleave", onLeave);
    host.addEventListener("pointercancel", onLeave);

    return () => {
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("pointercancel", onLeave);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return <span ref={ref} aria-hidden className="spotlight-glow" />;
}
