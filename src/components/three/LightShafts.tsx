"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useScene } from "@/store/useScene";

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  varying float vRadial;

  void main() {
    vUv = uv;
    vRadial = length(position.xz) / max(1.0, 3.4);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uIntensity;
  uniform float uTime;
  varying vec2 vUv;
  varying float vRadial;

  void main() {
    float radial = smoothstep(1.0, 0.05, vRadial);
    float vertical = smoothstep(0.0, 0.42, vUv.y) * smoothstep(1.0, 0.55, vUv.y);
    float flicker = 0.86 + 0.14 * sin(uTime * 0.8);
    float alpha = radial * vertical * uIntensity * flicker;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

function Shaft({
  position,
  rotation,
  color,
  intensity,
  radius,
  height,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  color: string;
  intensity: number;
  radius: number;
  height: number;
}) {
  const material = useRef<THREE.ShaderMaterial>(null!);
  const uniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color(color) },
      uIntensity: { value: intensity },
      uTime: { value: 0 },
    }),
    [color, intensity],
  );

  useFrame((state) => {
    if (!material.current) return;
    material.current.uniforms.uTime.value = state.clock.elapsedTime;
    const { scroll, reducedMotion } = useScene.getState();
    const p = Math.min(1, Math.max(0, scroll));
    const swell = reducedMotion ? 1 : 0.8 + 0.4 * (0.5 - 0.5 * Math.cos(p * Math.PI * 2));
    material.current.uniforms.uIntensity.value = intensity * swell;
  });

  return (
    <mesh position={position} rotation={rotation}>
      <coneGeometry args={[radius, height, 40, 1, true]} />
      <shaderMaterial
        ref={material}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

export function LightShafts() {
  const quality = useScene((state) => state.quality);
  const high = quality === "high";

  return (
    <group>
      <Shaft
        position={[1.6, 4.6, 0.6]}
        rotation={[0.16, 0, 0.34]}
        color="#ffe9bd"
        intensity={high ? 0.2 : 0.12}
        radius={2.6}
        height={12}
      />
      <Shaft
        position={[-3.2, 5.2, -3.4]}
        rotation={[-0.1, 0, -0.42]}
        color="#c9d8f5"
        intensity={high ? 0.12 : 0.08}
        radius={2.2}
        height={13}
      />
      {high ? (
        <Shaft
          position={[0.2, 6.4, -8]}
          rotation={[0.05, 0, 0.08]}
          color="#e8cd87"
          intensity={0.09}
          radius={4.2}
          height={16}
        />
      ) : null}
    </group>
  );
}
