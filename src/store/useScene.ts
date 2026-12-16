"use client";

import { create } from "zustand";

export type Quality = "high" | "low";

type SceneState = {
  scroll: number;
  pointerX: number;
  pointerY: number;
  quality: Quality;
  reducedMotion: boolean;
  setScroll: (value: number) => void;
  setPointer: (x: number, y: number) => void;
  setQuality: (quality: Quality) => void;
  setReducedMotion: (value: boolean) => void;
};

export const useScene = create<SceneState>((set) => ({
  scroll: 0,
  pointerX: 0,
  pointerY: 0,
  quality: "low",
  reducedMotion: false,
  setScroll: (value) => set({ scroll: value }),
  setPointer: (x, y) => set({ pointerX: x, pointerY: y }),
  setQuality: (quality) => set({ quality }),
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
}));
