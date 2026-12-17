"use client";

import { useEffect, useRef } from "react";
import { readToolPrefs } from "./tool-storage";

/**
 * Restores persisted tool preferences on client mount without triggering SSR
 * hydration mismatches or synchronous setState inside effects.
 */
export function useRestoredToolPrefs<T extends Record<string, unknown>>(
  toolId: string,
  fallback: T,
  onRestore: (saved: T) => void,
): void {
  const fallbackRef = useRef(fallback);
  const restoreRef = useRef(onRestore);

  useEffect(() => {
    restoreRef.current = onRestore;
  }, [onRestore]);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      restoreRef.current(readToolPrefs(toolId, fallbackRef.current));
    });
    return () => {
      active = false;
    };
  }, [toolId]);
}
