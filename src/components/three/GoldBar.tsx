"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { useScene } from "@/store/useScene";
import { getSideStampTexture, getTopStampTexture } from "./stamp";

type Props = {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  size?: [number, number, number];
  withStamp?: boolean;
  spin?: number;
  float?: number;
  reactive?: boolean;
};

export function GoldBar({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  size = [2.7, 0.66, 1.18],
  withStamp = true,
  spin = 0.16,
  float = 0.06,
  reactive = true,
}: Props) {
  const group = useRef<THREE.Group>(null!);
  const topStamp = useMemo(() => (typeof document !== "undefined" ? getTopStampTexture() : null), []);
  const sideStamp = useMemo(() => (typeof document !== "undefined" ? getSideStampTexture() : null), []);
  const baseRotation = useMemo(() => new THREE.Euler(...rotation), [rotation]);
  const seed = useMemo(() => Math.random() * Math.PI * 2, []);

  useFrame((state, delta) => {
    const { pointerX, pointerY, scroll, reducedMotion } = useScene.getState();
    const g = group.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    const motion = reducedMotion ? 0 : 1;
    const follow = reactive ? 1 : 0;
    g.rotation.y =
      baseRotation.y + t * spin * motion + (pointerX * 0.32 + scroll * 1.6) * motion * follow;
    g.rotation.x =
      baseRotation.x +
      (pointerY * -0.12 * follow + Math.sin(t * 0.5 + seed) * 0.02) * motion;
    g.rotation.z = baseRotation.z + Math.sin(t * 0.35 + seed) * 0.015 * motion;
    g.position.y = position[1] + Math.sin(t * 0.75 + seed) * float * motion;
    g.position.x = position[0] + pointerX * 0.06 * motion * follow;
  });

  return (
    <group ref={group} position={position} rotation={rotation} scale={scale}>
      <RoundedBox args={size} radius={0.055} smoothness={5} steps={2} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#f2c96b"
          metalness={1}
          roughness={0.185}
          envMapIntensity={1.55}
          clearcoat={0.4}
          clearcoatRoughness={0.22}
          reflectivity={1}
        />
      </RoundedBox>

      {withStamp && topStamp && sideStamp ? (
        <>
          <mesh
            position={[0, size[1] / 2 + 0.0025, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            renderOrder={2}
          >
            <planeGeometry args={[size[0] * 0.92, size[2] * 0.88]} />
            <meshPhysicalMaterial {...engraving} map={topStamp} />
          </mesh>

          {[1, -1].map((side) => (
            <mesh
              key={side}
              position={[0, 0, (side * size[2]) / 2 + side * 0.0025]}
              rotation={[0, side === 1 ? 0 : Math.PI, 0]}
              renderOrder={2}
            >
              <planeGeometry args={[size[0] * 0.92, size[1] - 0.13]} />
              <meshPhysicalMaterial {...engraving} map={sideStamp} />
            </mesh>
          ))}
        </>
      ) : null}
    </group>
  );
}

/**
 * Engraved areas read as matte, darker gold: a rough metal with a reduced
 * environment reflection so the marks stay legible even where the polished
 * face blows out under the spotlights.
 */
const engraving = {
  transparent: true,
  depthWrite: false,
  polygonOffset: true,
  polygonOffsetFactor: -2,
  metalness: 0.6,
  roughness: 0.72,
  color: "#7a5714",
  envMapIntensity: 0.5,
} as const;
