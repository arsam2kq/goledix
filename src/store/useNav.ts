"use client";

import { create } from "zustand";

type NavState = {
  active: string;
  setActive: (id: string) => void;
};

export const useNav = create<NavState>((set) => ({
  active: "top",
  setActive: (id) => set((state) => (state.active === id ? state : { active: id })),
}));
