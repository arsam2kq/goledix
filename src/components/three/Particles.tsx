"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useScene } from "@/store/useScene";

const vertexShader = /* glsl */ `
  attribute float aScale;
  attribute float aSeed;
  uniform float uTime;
  uniform float uPixelRatio;
  varying float vSeed;
  varying float vFade;

  void main() {
    vSeed = aSeed;
    vec3 p = position;
    float t = uTime * 0.12 + aSeed * 6.2831;
    p.y += sin(t * 1.4) * 0.9 + mod(uTime * 0.22 + aSeed * 12.0, 14.0) - 7.0;
    p.x += cos(t * 0.8) * 0.9;
    p.z += sin(t * 0.6) * 0.7;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aScale * uPixelRatio * (240.0 / max(-mv.z, 0.001));
    vFade = smoothstep(0.0, 6.0, -mv.z) * smoothstep(70.0, 12.0, -mv.z);
  }
`;

const fragmentShader = /* glsl */ `
  varying float vSeed;
  varying float vFade;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;
    float core = smoothstep(0.5, 0.0, d);
    float glow = pow(core, 2.4);
    vec3 gold = vec3(1.0, 0.83, 0.42);
    vec3 platinum = vec3(0.88, 0.92, 1.0);
    vec3 color = mix(gold, platinum, step(0.82, vSeed));
    gl_FragColor = vec4(color, glow * vFade * 0.85);
  }
`;

export function Particles({ count = 1200 }: { count?: number }) {
  const points = useRef<THREE.Points>(null!);
  const material = useRef<THREE.ShaderMaterial>(null!);

  const { positions, scales, seeds } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const sc = new Float32Array(count);
    const sd = new Float32Array(count);
    for (let i = 0; i < count; i += 1) {
      pos[i * 3] = (Math.random() - 0.5) * 34;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 14;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 40 - 8;
      sc[i] = 0.35 + Math.random() * 1.5;
      sd[i] = Math.random();
    }
    return { positions: pos, scales: sc, seeds: sd };
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: typeof window !== "undefined" ? Math.min(window.devicePixelRatio, 2) : 1 },
    }),
    [],
  );

  useFrame((state) => {
    if (!material.current) return;
    const reduced = useScene.getState().reducedMotion;
    material.current.uniforms.uTime.value = reduced ? 0 : state.clock.elapsedTime;
  });

  return (
    <points ref={points} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aScale" args={[scales, 1]} />
        <bufferAttribute attach="attributes-aSeed" args={[seeds, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={material}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
