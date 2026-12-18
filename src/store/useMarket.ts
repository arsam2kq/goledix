"use client";

import { create } from "zustand";
import { fetchMarket } from "@/lib/data-source";
import type { MarketSnapshot, Quote } from "@/lib/types";

type MarketState = {
  snapshot: MarketSnapshot | null;
  error: string | null;
  loading: boolean;
  lastSync: number | null;
  refresh: () => Promise<void>;
};

export const useMarket = create<MarketState>((set, get) => ({
  snapshot: null,
  error: null,
  loading: true,
  lastSync: null,
  refresh: async () => {
    if (get().loading && get().snapshot) return;
    try {
      const data = (await fetchMarket()) as MarketSnapshot | { ok: false; error: string };
      if (!data.ok) {
        const message = "error" in data ? data.error : "دریافت داده ناموفق بود";
        set({ error: message, loading: false });
        return;
      }
      set({ snapshot: data, error: null, loading: false, lastSync: Date.now() });
    } catch {
      set({ error: "اتصال به سرور داده برقرار نشد", loading: false });
    }
  },
}));

export function quoteOf(snapshot: MarketSnapshot | null, key: string): Quote | null {
  return snapshot?.quotes[key] ?? null;
}
