"use client";

import dynamic from "next/dynamic";

const SceneRoot = dynamic(() => import("./SceneRoot"), {
  ssr: false,
  loading: () => <div className="fixed inset-0 z-0 bg-obsidian" />,
});

export function LazyScene() {
  return <SceneRoot />;
}
