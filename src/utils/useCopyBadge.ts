import { useCallback, useEffect, useRef, useState } from "react";
import { trackGearEvent } from "./telemetry";
import { hapticTap } from "./telegram";

export function useCopyBadge() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );

  const copy = useCallback(
    async (text: string, meta: Record<string, unknown> = {}) => {
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text);
      } catch {
        // Clipboard API unavailable: still show feedback
      }
      trackGearEvent("copy_summary", meta);
      hapticTap("medium");
      setCopied(true);
      if (timer.current !== null) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2000);
    },
    [],
  );

  return { copied, copy };
}
