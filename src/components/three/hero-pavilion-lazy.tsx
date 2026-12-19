"use client";

import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";

const HeroPavilionScene = dynamic(
  () =>
    import("@/components/three/hero-pavilion").then(
      (mod) => mod.HeroPavilionScene
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#F0EFE0]">
        <div className="flex items-center gap-2 text-xs font-medium text-[#304B8E]">
          <Loader2 className="h-4 w-4 animate-spin text-[#4688BD]" />
          <span>Loading 3D Pavilion...</span>
        </div>
      </div>
    ),
  }
);

export function HeroPavilionLazy() {
  return <HeroPavilionScene />;
}
