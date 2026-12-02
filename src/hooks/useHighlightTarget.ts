import { useEffect, useState } from 'react';

/**
 * Scrolls smoothly to an element matching targetId once rendered and highlights it briefly.
 */
export function useHighlightTarget(targetId: string | null, deps: unknown[] = []) {
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  useEffect(() => {
    if (!targetId) {
      setHighlightedId(null);
      return;
    }

    setHighlightedId(targetId);

    const scrollTimer = window.setTimeout(() => {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 90);

    const clearTimer = window.setTimeout(() => {
      setHighlightedId((prev) => (prev === targetId ? null : prev));
    }, 3200);

    return () => {
      window.clearTimeout(scrollTimer);
      window.clearTimeout(clearTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetId, ...deps]);

  return highlightedId;
}
