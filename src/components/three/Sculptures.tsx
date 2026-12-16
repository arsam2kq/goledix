"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useScene } from "@/store/useScene";
import { GoldBar } from "./GoldBar";

function GoldCoin({ scale = 1 }: { scale?: number }) {
  return (
    <group scale={scale}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.44, 0.44, 0.075, 56]} />
        <meshPhysicalMaterial
          color="#f2c96b"
          metalness={1}
          roughness={0.15}
          envMapIntensity={1.65}
          clearcoat={0.5}
          clearcoatRoughness={0.18}
        />
      </mesh>
      <mesh>
        <torusGeometry args={[0.44, 0.03, 16, 72]} />
        <meshPhysicalMaterial color="#f7d98a" metalness={1} roughness={0.08} envMapIntensity={1.9} />
      </mesh>
      {[1, -1].map((side) => (
        <group key={side} position={[0, 0, side * 0.045]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.3, 0.3, 0.016, 48]} />
            <meshPhysicalMaterial color="#e6ba57" metalness={1} roughness={0.26} envMapIntensity={1.35} />
          </mesh>
          <mesh position={[0, 0, side * 0.012]}>
            <torusGeometry args={[0.19, 0.022, 12, 48]} />
            <meshPhysicalMaterial color="#f7d98a" metalness={1} roughness={0.1} envMapIntensity={1.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Floating({
  children,
  position,
  speed = 0.4,
  amplitude = 0.3,
  seed = 0,
}: {
  children: React.ReactNode;
  position: [number, number, number];
  speed?: number;
  amplitude?: number;
  seed?: number;
}) {
  const group = useRef<THREE.Group>(null!);

  useFrame((state) => {
    const { reducedMotion } = useScene.getState();
    if (!group.current) return;
    const t = state.clock.elapsedTime;
    if (reducedMotion) return;
    group.current.position.y = position[1] + Math.sin(t * speed + seed) * amplitude;
    group.current.rotation.y += 0.0016;
  });

  return (
    <group ref={group} position={position}>
      {children}
    </group>
  );
}

const STACK_ROWS: Array<{ y: number; xs: number[] }> = [
  { y: 0, xs: [-1.24, 0, 1.24] },
  { y: 0.31, xs: [-0.62, 0.62] },
  { y: 0.62, xs: [0] },
];

function VaultStack({ position }: { position: [number, number, number] }) {
  return (
    <group position={position} rotation={[0, -0.35, 0]}>
      {STACK_ROWS.map((row, rowIndex) =>
        row.xs.map((x) => (
          <group
            key={`${rowIndex}-${x}`}
            position={[x, row.y, 0]}
            rotation={[0, x * 0.1, 0]}
            scale={0.55}
          >
            <GoldBar size={[2.2, 0.54, 1]} withStamp={false} spin={0} float={0} reactive={false} />
          </group>
        )),
      )}
    </group>
  );
}

export function Sculptures() {
  const quality = useScene((state) => state.quality);
  const high = quality === "high";

  const obelisk = useMemo(() => {
    const geometry = new THREE.CylinderGeometry(0.34, 0.62, 3.4, 6, 1);
    geometry.rotateZ(Math.PI / 6);
    return geometry;
  }, []);

  return (
    <group>
      <Floating position={[-5.4, 2.1, -6.6]} speed={0.32} amplitude={0.26} seed={1.2}>
        <mesh>
          <torusKnotGeometry args={[1.05, 0.26, 220, 32, 2, 3]} />
          <meshPhysicalMaterial
            color="#f0c96b"
            metalness={1}
            roughness={0.14}
            envMapIntensity={1.6}
            clearcoat={0.6}
            clearcoatRoughness={0.18}
          />
        </mesh>
      </Floating>

      <Floating position={[5.6, 1.5, -5.4]} speed={0.26} amplitude={0.34} seed={3.4}>
        <mesh>
          <icosahedronGeometry args={[1.25, 1]} />
          <meshPhysicalMaterial
            color="#e9eefc"
            metalness={0.16}
            roughness={0.05}
            transparent
            opacity={high ? 0.5 : 0.42}
            envMapIntensity={2.4}
            clearcoat={1}
            clearcoatRoughness={0.05}
            ior={1.5}
            side={THREE.DoubleSide}
          />
        </mesh>
      </Floating>

      <Floating position={[3.1, -0.15, -2.4]} speed={0.22} amplitude={0.14} seed={5.1}>
        <mesh geometry={obelisk}>
          <meshPhysicalMaterial
            color="#dcb85a"
            metalness={1}
            roughness={0.24}
            envMapIntensity={1.4}
            clearcoat={0.3}
          />
        </mesh>
      </Floating>

      <Floating position={[-3.6, 0.35, -1.6]} speed={0.44} amplitude={0.2} seed={2.2}>
        <group rotation={[0.2, 0.5, -0.15]} scale={0.62}>
          <GoldBar size={[2.2, 0.54, 1]} withStamp={false} spin={0} float={0} />
        </group>
      </Floating>

      <Floating position={[4.4, 3.4, -3.6]} speed={0.36} amplitude={0.28} seed={4.6}>
        <group rotation={[0.1, -0.6, 0.25]} scale={0.42}>
          <GoldBar size={[2.2, 0.54, 1]} withStamp={false} spin={0} float={0} />
        </group>
      </Floating>

      <Floating position={[-1.9, 3.2, -4.4]} speed={0.28} amplitude={0.24} seed={6.3}>
        <mesh>
          <sphereGeometry args={[0.62, 48, 48]} />
          <meshPhysicalMaterial
            color="#f4d07a"
            metalness={1}
            roughness={0.05}
            envMapIntensity={2.2}
          />
        </mesh>
      </Floating>

      <Floating position={[1.1, -0.55, -9.2]} speed={0.2} amplitude={0.18} seed={7.7}>
        <mesh rotation={[1.2, 0.4, 0.2]}>
          <torusGeometry args={[1.9, 0.06, 12, 128]} />
          <meshStandardMaterial
            color="#f8f7f2"
            emissive="#e8cd87"
            emissiveIntensity={1.2}
            metalness={1}
            roughness={0.3}
            toneMapped={false}
          />
        </mesh>
      </Floating>

      <Floating position={[-2.25, 0.95, 0.9]} speed={0.34} amplitude={0.22} seed={8.4}>
        <group rotation={[0.35, 0.4, -0.2]}>
          <GoldCoin scale={0.5} />
        </group>
      </Floating>

      <Floating position={[-2.7, 0.3, 0.8]} speed={0.28} amplitude={0.18} seed={9.1}>
        <group rotation={[-0.3, -0.5, 0.25]}>
          <GoldCoin scale={0.42} />
        </group>
      </Floating>

      <Floating position={[-0.6, 1.85, -1.2]} speed={0.3} amplitude={0.26} seed={10.6}>
        <group rotation={[0.5, 0.2, 0.4]}>
          <GoldCoin scale={0.34} />
        </group>
      </Floating>

      <Floating position={[4.6, -1.1, -9.6]} speed={0.2} amplitude={0.12} seed={11.8}>
        <VaultStack position={[0, 0, 0]} />
      </Floating>
    </group>
  );
}
