"use client";

import { useEffect } from "react";
import { useMarket } from "@/store/useMarket";

export function MarketProvider() {
  const refresh = useMarket((state) => state.refresh);

  useEffect(() => {
    void refresh();
    const interval = window.setInterval(() => void refresh(), 30_000);

    const onVisible = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refresh]);

  return null;
}
