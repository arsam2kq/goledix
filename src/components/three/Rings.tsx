"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useScene } from "@/store/useScene";

type RingConfig = {
  position: [number, number, number];
  rotation: [number, number, number];
  radius: number;
  tube: number;
  speed: number;
  emissive?: string;
  dim?: boolean;
};

const RINGS: RingConfig[] = [
  { position: [0, -2.35, -9.6], rotation: [1.45, 0, 0.06], radius: 5.2, tube: 0.085, speed: 0.05, dim: true },
  { position: [0, -3.4, -26], rotation: [0.24, 0.16, 0.1], radius: 10.5, tube: 0.2, speed: 0.04, dim: true },
  { position: [-5.2, 3.4, -11], rotation: [1.22, 0.6, -0.3], radius: 3.2, tube: 0.08, speed: -0.11 },
  { position: [5.4, 0.6, -12], rotation: [0.3, -0.5, 0.62], radius: 4.2, tube: 0.1, speed: 0.09 },
  {
    position: [1.9, -0.95, -6.4],
    rotation: [1.42, 0.1, 0.2],
    radius: 2.05,
    tube: 0.035,
    speed: 0.16,
    emissive: "#e8cd87",
  },
];

function Ring({ config, index }: { config: RingConfig; index: number }) {
  const mesh = useRef<THREE.Mesh>(null!);
  const seed = useMemo(() => index * 1.37, [index]);

  useFrame((state) => {
    const { reducedMotion, scroll } = useScene.getState();
    if (!mesh.current || reducedMotion) return;
    const t = state.clock.elapsedTime;
    mesh.current.rotation.z = config.rotation[2] + t * config.speed;
    mesh.current.rotation.x = config.rotation[0] + Math.sin(t * 0.18 + seed) * 0.06;
    mesh.current.position.y = config.position[1] + Math.sin(t * 0.32 + seed) * 0.22 + scroll * 1.2;
  });

  return (
    <mesh ref={mesh} position={config.position} rotation={config.rotation}>
      <torusGeometry args={[config.radius, config.tube, 20, 160]} />
      {config.emissive ? (
        <meshStandardMaterial
          color={config.emissive}
          emissive={config.emissive}
          emissiveIntensity={2.4}
          metalness={1}
          roughness={0.25}
          toneMapped={false}
        />
      ) : (
        <meshPhysicalMaterial
          color={config.dim ? "#6b5a2c" : "#e9c265"}
          metalness={1}
          roughness={config.dim ? 0.45 : 0.16}
          envMapIntensity={config.dim ? 0.5 : 1.3}
          clearcoat={0.5}
        />
      )}
    </mesh>
  );
}

export function Rings() {
  return (
    <group>
      {RINGS.map((config, index) => (
        <Ring key={index} config={config} index={index} />
      ))}
    </group>
  );
}
