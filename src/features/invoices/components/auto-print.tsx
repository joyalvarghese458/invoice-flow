"use client";
import { useEffect } from "react";

function waitForImage(image: HTMLImageElement) {
  if (image.complete) return Promise.resolve();
  return new Promise<void>((resolve) => {
    image.addEventListener("load", () => resolve(), { once: true });
    image.addEventListener("error", () => resolve(), { once: true });
  });
}

export function AutoPrint({ enabled }: { enabled: boolean }) {
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    const assetsReady = Promise.all([
      ...Array.from(document.querySelectorAll<HTMLImageElement>(".invoice-preview img")).map(waitForImage),
      document.fonts?.ready ?? Promise.resolve(),
    ]);
    const ready = Promise.race([assetsReady, new Promise<void>((resolve) => window.setTimeout(resolve, 10_000))]);
    void ready.then(() => requestAnimationFrame(() => { if (!cancelled) window.print(); }));
    return () => { cancelled = true; };
  }, [enabled]);
  return null;
}
