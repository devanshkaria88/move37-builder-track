"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Count up from 0 to `target` when `active` flips true.
 * Eased (fast then settling) so the resolving number feels deliberate, not linear.
 */
export function useCountUp(target: number, active: boolean, durationMs = 1900): number {
  const [value, setValue] = useState(0);
  const frame = useRef<number | null>(null);

  useEffect(() => {
    if (!active) {
      setValue(0);
      return;
    }
    let startTs: number | null = null;
    const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

    const tick = (ts: number) => {
      if (startTs === null) startTs = ts;
      const elapsed = ts - startTs;
      const t = Math.min(1, elapsed / durationMs);
      setValue(Math.round(easeOutCubic(t) * target));
      if (t < 1) frame.current = requestAnimationFrame(tick);
    };

    frame.current = requestAnimationFrame(tick);
    return () => {
      if (frame.current) cancelAnimationFrame(frame.current);
    };
  }, [target, active, durationMs]);

  return value;
}
