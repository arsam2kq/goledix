"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useScene } from "@/store/useScene";

type Mood = {
  at: number;
  key: string;
  rim: string;
  fill: string;
  ambient: string;
  keyI: number;
  rimI: number;
  fillI: number;
  ambientI: number;
};

// One lighting mood per stretch of the page: hero → showcase → market →
// analytics → calculator → finale. Colours cross-fade with scroll progress.
const MOODS: Mood[] = [
  { at: 0.0, key: "#ffe6b0", rim: "#9fb4d8", fill: "#d4af37", ambient: "#8f9bb5", keyI: 1.0, rimI: 1.0, fillI: 1.0, ambientI: 1.0 },
  { at: 0.22, key: "#e6eeff", rim: "#a7b6d8", fill: "#c9d8f5", ambient: "#93a4c8", keyI: 0.86, rimI: 1.18, fillI: 0.9, ambientI: 1.05 },
  { at: 0.42, key: "#ffe2a6", rim: "#8ea6d6", fill: "#d4af37", ambient: "#8f9bb5", keyI: 1.12, rimI: 0.92, fillI: 1.1, ambientI: 0.95 },
  { at: 0.6, key: "#fff0d2", rim: "#b7c6e6", fill: "#e8cd87", ambient: "#98a6c4", keyI: 1.0, rimI: 1.05, fillI: 1.0, ambientI: 1.0 },
  { at: 0.78, key: "#ffdf9a", rim: "#9fb4d8", fill: "#d4af37", ambient: "#8f9bb5", keyI: 1.15, rimI: 0.9, fillI: 1.15, ambientI: 0.92 },
  { at: 1.0, key: "#ffe9bd", rim: "#a7b6d8", fill: "#e8cd87", ambient: "#95a2bf", keyI: 1.05, rimI: 1.0, fillI: 1.0, ambientI: 0.98 },
];

const BASE = { key: 70, rim: 55, fill: 22, ambient: 0.28 };

function smoothstep(t: number) {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
}

export function MoodLighting() {
  const key = useRef<THREE.SpotLight>(null!);
  const rim = useRef<THREE.SpotLight>(null!);
  const fill = useRef<THREE.SpotLight>(null!);
  const ambient = useRef<THREE.AmbientLight>(null!);
  const sweep = useRef<THREE.PointLight>(null!);

  const cKey = useMemo(() => new THREE.Color(), []);
  const cRim = useMemo(() => new THREE.Color(), []);
  const cFill = useMemo(() => new THREE.Color(), []);
  const cAmb = useMemo(() => new THREE.Color(), []);
  const tmpA = useMemo(() => new THREE.Color(), []);
  const tmpB = useMemo(() => new THREE.Color(), []);

  useFrame(() => {
    const { scroll, reducedMotion } = useScene.getState();
    const p = Math.min(1, Math.max(0, scroll));

    let i = 0;
    while (i < MOODS.length - 2 && p > MOODS[i + 1].at) i += 1;
    const from = MOODS[i];
    const to = MOODS[i + 1];
    const span = Math.max(0.0001, to.at - from.at);
    const t = smoothstep((p - from.at) / span);

    // A slow breathing drift keeps the light alive even without scrolling.
    const drift = reducedMotion ? 1 : 1 + Math.sin(performance.now() * 0.00035) * 0.04;

    cKey.copy(tmpA.set(from.key)).lerp(tmpB.set(to.key), t);
    cRim.copy(tmpA.set(from.rim)).lerp(tmpB.set(to.rim), t);
    cFill.copy(tmpA.set(from.fill)).lerp(tmpB.set(to.fill), t);
    cAmb.copy(tmpA.set(from.ambient)).lerp(tmpB.set(to.ambient), t);

    if (key.current) {
      key.current.color.copy(cKey);
      key.current.intensity = THREE.MathUtils.lerp(from.keyI, to.keyI, t) * BASE.key * drift;
    }
    if (rim.current) {
      rim.current.color.copy(cRim);
      rim.current.intensity = THREE.MathUtils.lerp(from.rimI, to.rimI, t) * BASE.rim * drift;
    }
    if (fill.current) {
      fill.current.color.copy(cFill);
      fill.current.intensity = THREE.MathUtils.lerp(from.fillI, to.fillI, t) * BASE.fill * drift;
    }
    if (ambient.current) {
      ambient.current.color.copy(cAmb);
      ambient.current.intensity = THREE.MathUtils.lerp(from.ambientI, to.ambientI, t) * BASE.ambient;
    }

    // A travelling specular light that sweeps across the polished metal.
    if (sweep.current) {
      const time = performance.now() * 0.001;
      const motion = reducedMotion ? 0 : 1;
      sweep.current.position.set(
        Math.sin(time * 0.32) * 3.4 * motion,
        1.5 + Math.sin(time * 0.47) * 0.7 * motion,
        2.9 + Math.cos(time * 0.32) * 0.9 * motion,
      );
      sweep.current.intensity = (9 + Math.sin(time * 0.85) * 3.5) * (reducedMotion ? 0.6 : 1);
    }
  });

  return (
    <>
      <ambientLight ref={ambient} intensity={BASE.ambient} color="#8f9bb5" />

      <spotLight
        ref={key}
        position={[3.4, 7.4, 4.6]}
        angle={0.52}
        penumbra={1}
        intensity={BASE.key}
        distance={26}
        color="#ffe6b0"
        decay={2}
      />
      <spotLight
        ref={rim}
        position={[-6.2, 3.4, -2.4]}
        angle={0.68}
        penumbra={1}
        intensity={BASE.rim}
        distance={30}
        color="#9fb4d8"
        decay={2}
      />
      <spotLight
        ref={fill}
        position={[0.4, -1.2, 6.5]}
        angle={0.9}
        penumbra={1}
        intensity={BASE.fill}
        distance={18}
        color="#d4af37"
        decay={2}
      />
      <pointLight position={[-2.4, 1.6, -5.5]} intensity={14} distance={20} color="#e8cd87" />
      <pointLight position={[4.6, 2.8, -8.5]} intensity={10} distance={24} color="#8ea6d6" />
      <pointLight ref={sweep} position={[0, 1.6, 2.9]} intensity={9} distance={16} decay={2} color="#fff3d6" />
      <pointLight position={[0, -0.85, 0.3]} intensity={9} distance={8} decay={2} color="#e8cd87" />
    </>
  );
}
