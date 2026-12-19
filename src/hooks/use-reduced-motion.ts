'use client';

// Source: platform design system (packages/ui/src/hooks), adapted from beUI / Arc UI reveal patterns. Licence: MIT.

import { useSyncExternalStore } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';

function subscribe(onChange: () => void) {
  const mql = window.matchMedia(QUERY);
  mql.addEventListener('change', onChange);
  return () => mql.removeEventListener('change', onChange);
}

/**
 * True when the user asked for reduced motion. Returns `true` during SSR so
 * the server never renders motion that the client would then have to undo.
 */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => true,
  );
}
