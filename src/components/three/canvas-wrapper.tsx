"use client";

import React, { Suspense, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Loader2 } from "lucide-react";

interface CanvasWrapperProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  className?: string;
  camera?: { position?: [number, number, number]; fov?: number };
}

function detectWebGL(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

export function CanvasWrapper({
  children,
  fallback,
  className = "h-full w-full",
  camera = { position: [0, 2.2, 8.5], fov: 45 },
}: CanvasWrapperProps) {
  const [webglSupported, setWebglSupported] = useState<boolean | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setWebglSupported(detectWebGL());
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  if (webglSupported === null) {
    return (
      <div className={`flex items-center justify-center bg-[#F0EFE0] ${className}`}>
        <div className="flex items-center gap-2 text-xs font-medium text-[#304B8E]">
          <Loader2 className="h-4 w-4 animate-spin text-[#4688BD]" />
          <span>Loading 3D Exhibition...</span>
        </div>
      </div>
    );
  }

  if (!webglSupported) {
    return (
      <div className={className}>
        {fallback ?? (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#F0EFE0] via-[#83D7EA]/20 to-[#4688BD]/20 p-6 text-center">
            <p className="text-sm font-medium text-[#304B8E]">
              3D view unavailable on this device. Showing standard view.
            </p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      <Suspense
        fallback={
          <div className="flex h-full w-full items-center justify-center bg-[#F0EFE0]">
            <div className="flex items-center gap-2 text-xs font-medium text-[#304B8E]">
              <Loader2 className="h-4 w-4 animate-spin text-[#4688BD]" />
              <span>Preparing 3D Space...</span>
            </div>
          </div>
        }
      >
        <Canvas
          shadows
          dpr={[1, 1.5]}
          frameloop={reducedMotion ? "demand" : "always"}
          camera={camera}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        >
          {children}
        </Canvas>
      </Suspense>
    </div>
  );
}
