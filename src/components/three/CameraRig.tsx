"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useScene } from "@/store/useScene";

type Keyframe = {
  at: number;
  position: [number, number, number];
  look: [number, number, number];
  fov: number;
};

const KEYFRAMES: Keyframe[] = [
  { at: 0.0, position: [0.4, 0.8, 10.6], look: [0, -0.2, 0], fov: 36 },
  { at: 0.13, position: [2.9, 1.2, 8.2], look: [0, -0.05, 0], fov: 39 },
  { at: 0.27, position: [0.3, 2.5, 14.2], look: [0, 1.1, -7], fov: 46 },
  { at: 0.41, position: [-0.7, 0.5, 9.6], look: [0, 0.15, -2], fov: 40 },
  { at: 0.55, position: [-2.4, 3.3, 11.2], look: [0.4, -0.2, -9], fov: 45 },
  { at: 0.7, position: [1.9, 0.9, 6.9], look: [0, 0.05, -1], fov: 39 },
  { at: 0.84, position: [0, 1.9, 15.4], look: [0, 0.5, -11], fov: 46 },
  { at: 1.0, position: [0, 2.8, 21.5], look: [0, 0.4, -15], fov: 48 },
];

function smoothstep(t: number) {
  const clamped = Math.min(1, Math.max(0, t));
  return clamped * clamped * (3 - 2 * clamped);
}

export function CameraRig() {
  const { camera } = useThree();
  const look = useRef(new THREE.Vector3(0, 0.05, 0));
  const targetPosition = useMemo(() => new THREE.Vector3(), []);
  const targetLook = useMemo(() => new THREE.Vector3(), []);
  const fovRef = useRef(38);
  const rollRef = useRef(0);

  useFrame((state, delta) => {
    const { scroll, pointerX, pointerY, reducedMotion } = useScene.getState();
    const progress = Math.min(1, Math.max(0, scroll));

    let index = 0;
    while (index < KEYFRAMES.length - 2 && progress > KEYFRAMES[index + 1].at) index += 1;
    const from = KEYFRAMES[index];
    const to = KEYFRAMES[index + 1];
    const span = Math.max(0.0001, to.at - from.at);
    const local = smoothstep((progress - from.at) / span);

    targetPosition.set(
      THREE.MathUtils.lerp(from.position[0], to.position[0], local),
      THREE.MathUtils.lerp(from.position[1], to.position[1], local),
      THREE.MathUtils.lerp(from.position[2], to.position[2], local),
    );
    targetLook.set(
      THREE.MathUtils.lerp(from.look[0], to.look[0], local),
      THREE.MathUtils.lerp(from.look[1], to.look[1], local),
      THREE.MathUtils.lerp(from.look[2], to.look[2], local),
    );

    const motion = reducedMotion ? 0 : 1;
    const t = state.clock.elapsedTime;
    targetPosition.x += pointerX * 0.95 * motion + Math.sin(t * 0.19) * 0.12 * motion;
    targetPosition.y += pointerY * 0.5 * motion + Math.cos(t * 0.23) * 0.08 * motion;
    targetLook.x += pointerX * 0.22 * motion;
    targetLook.y += pointerY * 0.12 * motion;

    const damp = 1 - Math.exp(-delta * 2.4);
    camera.position.lerp(targetPosition, damp);
    look.current.lerp(targetLook, damp);
    camera.lookAt(look.current);

    // Subtle dutch tilt that follows the cursor — adds a cinematic roll.
    rollRef.current = THREE.MathUtils.lerp(rollRef.current, pointerX * 0.016 * motion, damp);
    camera.rotateZ(rollRef.current);

    const targetFov = THREE.MathUtils.lerp(from.fov, to.fov, local);
    fovRef.current = THREE.MathUtils.lerp(fovRef.current, targetFov, damp);
    const perspective = camera as THREE.PerspectiveCamera;
    if (Math.abs(perspective.fov - fovRef.current) > 0.01) {
      perspective.fov = fovRef.current;
      perspective.updateProjectionMatrix();
    }
  });

  return null;
}
