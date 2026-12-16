"use client";

import { ContactShadows } from "@react-three/drei";
import { useScene } from "@/store/useScene";
import { CameraRig } from "./CameraRig";
import { Effects } from "./Effects";
import { SceneEnvironment } from "./Environment";
import { Floor } from "./Floor";
import { GoldBar } from "./GoldBar";
import { LightShafts } from "./LightShafts";
import { MoodLighting } from "./MoodLighting";
import { Particles } from "./Particles";
import { PerfGuard } from "./PerfGuard";
import { Rings } from "./Rings";
import { Sculptures } from "./Sculptures";
import { Waves } from "./Waves";

export function World() {
  const quality = useScene((state) => state.quality);
  const high = quality === "high";
  const hidden = new Set(
    (typeof window !== "undefined"
      ? new URLSearchParams(window.location.search).get("hide")
      : null
    )?.split(",") ?? [],
  );

  return (
    <>
      <color attach="background" args={["#050608"]} />
      <fog attach="fog" args={["#050608", 16, 52]} />

      <SceneEnvironment />
      <MoodLighting />

      <GoldBar position={[0, 0.1, 0]} rotation={[0.46, -0.5, 0.02]} scale={1.02} spin={0.14} />

      {hidden.has("shadows") ? null : (
      <ContactShadows
        position={[0, -1.28, 0]}
        opacity={0.7}
        scale={16}
        blur={2.6}
        far={4.5}
        resolution={high ? 512 : 128}
        color="#000000"
        frames={1}
      />
      )}

      {hidden.has("floor") ? null : <Floor />}
      {hidden.has("rings") ? null : <Rings />}
      {hidden.has("sculptures") ? null : <Sculptures />}
      {hidden.has("waves") ? null : <Waves />}
      {hidden.has("shafts") ? null : <LightShafts />}
      {hidden.has("particles") ? null : <Particles count={high ? 900 : 420} />}

      <CameraRig />
      <PerfGuard />
      <Effects />
    </>
  );
}
