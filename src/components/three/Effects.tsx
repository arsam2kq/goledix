"use client";

import { Bloom, DepthOfField, EffectComposer, Noise, Vignette } from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import { useScene } from "@/store/useScene";

export function Effects() {
  const quality = useScene((state) => state.quality);

  if (quality !== "high") {
    return (
      <EffectComposer multisampling={0} enableNormalPass={false}>
        <Bloom intensity={0.28} luminanceThreshold={0.8} luminanceSmoothing={0.2} mipmapBlur radius={0.5} />
        <Vignette offset={0.3} darkness={0.82} eskil={false} />
      </EffectComposer>
    );
  }

  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <DepthOfField focusDistance={0.015} focalLength={0.04} bokehScale={2.2} height={360} />
      <Bloom
        intensity={0.36}
        luminanceThreshold={0.76}
        luminanceSmoothing={0.24}
        mipmapBlur
        radius={0.6}
      />
      <Noise premultiply blendFunction={BlendFunction.OVERLAY} opacity={0.022} />
      <Vignette offset={0.26} darkness={0.9} eskil={false} />
    </EffectComposer>
  );
}
