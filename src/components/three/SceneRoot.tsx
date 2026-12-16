"use client";

import { Suspense, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { useScene } from "@/store/useScene";
import { World } from "./World";

export default function SceneRoot() {
  const setQuality = useScene((state) => state.setQuality);
  const setPointer = useScene((state) => state.setPointer);
  const setScroll = useScene((state) => state.setScroll);
  const setReducedMotion = useScene((state) => state.setReducedMotion);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReducedMotion(reduced);

    setQuality("low");

    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setScroll(max > 0 ? window.scrollY / max : 0);
      });
    };

    const onPointer = (event: PointerEvent) => {
      setPointer(
        (event.clientX / window.innerWidth) * 2 - 1,
        -((event.clientY / window.innerHeight) * 2 - 1),
      );
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("pointermove", onPointer, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("pointermove", onPointer);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [setPointer, setQuality, setScroll, setReducedMotion]);

  const quality = useScene((state) => state.quality);

  return (
    <div className="pointer-events-none fixed inset-0 z-0">
      <Canvas
        dpr={quality === "high" ? [1, 1.6] : [1, 1.15]}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          alpha: false,
          stencil: false,
        }}
        camera={{ fov: 38, near: 0.1, far: 140, position: [0, 0.55, 8.6] }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 0.98;
        }}
      >
        <Suspense fallback={null}>
          <World />
        </Suspense>
      </Canvas>
    </div>
  );
}
