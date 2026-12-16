"use client";

import { MeshReflectorMaterial } from "@react-three/drei";
import { useScene } from "@/store/useScene";
import { getFloorFadeTexture, getFloorGradientTexture } from "./floorFade";

export function Floor() {
  const quality = useScene((state) => state.quality);
  const high = quality === "high";
  const fade = getFloorFadeTexture();
  const gradient = getFloorGradientTexture();

  if (!high) {
    return (
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.32, -4]}>
        <planeGeometry args={[70, 70]} />
        <meshBasicMaterial
          map={gradient}
          alphaMap={fade}
          transparent
          toneMapped
        />
      </mesh>
    );
  }

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.32, -4]}>
      <planeGeometry args={[70, 70]} />
      <MeshReflectorMaterial
        resolution={high ? 256 : 160}
        mixBlur={1.4}
        mixStrength={9}
        blur={[220, 80]}
        mirror={0.32}
        depthScale={1.15}
        minDepthThreshold={0.35}
        maxDepthThreshold={1.5}
        color="#02040a"
        metalness={0.22}
        roughness={0.86}
      />
    </mesh>
  );
}
