"use client";
import { useEffect } from "react";
export function AutoPrint({ enabled }: { enabled: boolean }) { useEffect(() => { if (enabled) requestAnimationFrame(() => window.print()); }, [enabled]); return null; }
