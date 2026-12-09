import { useEffect, useState } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';

function readPreference(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  try {
    return window.matchMedia(QUERY).matches;
  } catch {
    // Some embedded webviews throw on unsupported queries.
    return false;
  }
}

/**
 * Tracks the visitor's reduced-motion preference so decorative motion can be
 * switched off. Mirrors the defensive style used in ThemeContext.
 */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(readPreference);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    let media: MediaQueryList;
    try {
      media = window.matchMedia(QUERY);
    } catch {
      return;
    }

    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    setReduced(media.matches);

    if (typeof media.addEventListener === 'function') {
      media.addEventListener('change', onChange);
      return () => media.removeEventListener('change', onChange);
    }

    // Safari < 14 fallback.
    media.addListener(onChange);
    return () => media.removeListener(onChange);
  }, []);

  return reduced;
}
