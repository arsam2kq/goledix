"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useScene } from "@/store/useScene";

const vertexShader = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormalW;
  varying vec3 vPosW;
  varying float vHeight;

  float wave(vec2 p, float t) {
    return sin(p.x * 0.52 + t * 0.5) * 0.42
         + sin(p.y * 0.37 - t * 0.38) * 0.33
         + sin((p.x + p.y) * 0.23 + t * 0.29) * 0.26
         + sin(length(p) * 0.16 - t * 0.22) * 0.3;
  }

  void main() {
    vec3 p = position;
    float h = wave(p.xy, uTime);
    p.z += h;

    float e = 0.4;
    float hx = wave(p.xy + vec2(e, 0.0), uTime) - h;
    float hy = wave(p.xy + vec2(0.0, e), uTime) - h;
    vec3 n = normalize(vec3(-hx / e, -hy / e, 1.0));

    vNormalW = normalize(mat3(modelMatrix) * n);
    vec4 wp = modelMatrix * vec4(p, 1.0);
    vPosW = wp.xyz;
    vHeight = h;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uDeep;
  uniform vec3 uGold;
  uniform vec3 uLightDir;
  varying vec3 vNormalW;
  varying vec3 vPosW;
  varying float vHeight;

  void main() {
    vec3 V = normalize(cameraPosition - vPosW);
    vec3 N = normalize(vNormalW);
    float fres = pow(1.0 - max(dot(N, V), 0.0), 2.4);
    float spec = pow(max(dot(reflect(-uLightDir, N), V), 0.0), 42.0);
    float heightMix = smoothstep(-0.85, 0.95, vHeight);

    vec3 base = mix(uDeep, uGold, heightMix * 0.5);
    float diffuse = max(dot(N, uLightDir), 0.0);
    vec3 color = base * (0.18 + 0.82 * diffuse);
    color += uGold * fres * 0.85;
    color += vec3(1.0, 0.94, 0.82) * spec * 1.6;

    float distanceFade = smoothstep(7.0, 19.0, -vPosW.z);
    float alpha = (0.14 + fres * 0.4) * distanceFade;
    gl_FragColor = vec4(color, alpha);
  }
`;

export function Waves() {
  const material = useRef<THREE.ShaderMaterial>(null!);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uDeep: { value: new THREE.Color("#070b16") },
      uGold: { value: new THREE.Color("#d4af37") },
      uLightDir: { value: new THREE.Vector3(0.35, 0.85, 0.4).normalize() },
    }),
    [],
  );

  useFrame((state) => {
    if (!material.current) return;
    const reduced = useScene.getState().reducedMotion;
    material.current.uniforms.uTime.value = reduced ? 1.4 : state.clock.elapsedTime;
  });

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.14, -30]}>
      <planeGeometry args={[46, 46, 96, 96]} />
      <shaderMaterial
        ref={material}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}
