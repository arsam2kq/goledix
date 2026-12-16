"use client";

import { useEffect, useRef } from "react";
import { useScene } from "@/store/useScene";

type Props = {
  children: React.ReactNode;
  className?: string;
  depth?: number;
};

// Translates its children with the pointer, driven straight from the scene
// store so hover parallax stays inside rAF without extra React renders.
export function PointerParallax({ children, className, depth = 16 }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const apply = () => {
      frame = 0;
      const node = ref.current;
      if (!node) return;
      const { pointerX, pointerY } = useScene.getState();
      node.style.transform = `translate3d(${(-pointerX * depth).toFixed(2)}px, ${(
        pointerY * depth * 0.55
      ).toFixed(2)}px, 0)`;
    };

    const unsubscribe = useScene.subscribe(() => {
      if (!frame) frame = requestAnimationFrame(apply);
    });

    return () => {
      unsubscribe();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [depth]);

  return (
    <div ref={ref} className={className} style={{ willChange: "transform" }}>
      {children}
    </div>
  );
}
