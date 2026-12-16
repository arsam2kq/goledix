"use client";

import { useEffect, useRef, useState } from "react";

type CountUpProps = {
  value: number;
  format: (value: number) => string;
  duration?: number;
  className?: string;
};

export function CountUp({ value, format, duration = 900, className }: CountUpProps) {
  const [display, setDisplay] = useState(value);
  const fromRef = useRef(value);
  const startRef = useRef(0);
  const frameRef = useRef(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplay(value);
      return;
    }
    const from = fromRef.current;
    const delta = value - from;
    if (Math.abs(delta) < 0.0001) {
      setDisplay(value);
      return;
    }
    startRef.current = performance.now();

    const tick = (now: number) => {
      const elapsed = (now - startRef.current) / duration;
      const progress = Math.min(1, elapsed);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(from + delta * eased);
      if (progress < 1) frameRef.current = requestAnimationFrame(tick);
      else fromRef.current = value;
    };

    frameRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameRef.current);
  }, [duration, value]);

  return <span className={className}>{format(display)}</span>;
}
