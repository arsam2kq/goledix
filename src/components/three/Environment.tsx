"use client";

import { Environment, Lightformer } from "@react-three/drei";

export function SceneEnvironment() {
  return (
    <>
      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#04050a"]} />
        <Lightformer
          form="rect"
          intensity={3.4}
          position={[0, 6, -7]}
          scale={[14, 7, 1]}
          color="#fff4dc"
        />
        <Lightformer
          form="rect"
          intensity={2.1}
          position={[-8, 2.5, 3]}
          rotation-y={Math.PI / 2}
          scale={[10, 5, 1]}
          color="#dbe2f0"
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          position={[8, 1.2, 2]}
          rotation-y={-Math.PI / 2}
          scale={[10, 4, 1]}
          color="#e8cd87"
        />
        <Lightformer form="ring" intensity={2.6} position={[0, -4, 4]} scale={7} color="#d4af37" />
        <Lightformer
          form="circle"
          intensity={2}
          position={[2.5, 5, 4]}
          scale={2.4}
          color="#ffffff"
        />
      </Environment>
    </>
  );
}
