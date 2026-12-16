import * as THREE from "three";

let cached: THREE.CanvasTexture | null = null;
let gradient: THREE.CanvasTexture | null = null;

export function getFloorFadeTexture(): THREE.CanvasTexture {
  if (cached) return cached;
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, "#ffffff");
    gradient.addColorStop(0.42, "#f2f2f2");
    gradient.addColorStop(0.72, "#4a4a4a");
    gradient.addColorStop(1, "#000000");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.NoColorSpace;
  cached = texture;
  return texture;
}

export function getFloorGradientTexture(): THREE.CanvasTexture {
  if (gradient) return gradient;
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#020306";
    ctx.fillRect(0, 0, size, size);
    const glow = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size * 0.42);
    glow.addColorStop(0, "rgba(58, 46, 24, 0.95)");
    glow.addColorStop(0.32, "rgba(30, 25, 14, 0.55)");
    glow.addColorStop(0.68, "rgba(10, 10, 14, 0.18)");
    glow.addColorStop(1, "rgba(2, 3, 6, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  gradient = texture;
  return texture;
}
