"use client";

import { useSyncExternalStore } from "react";

// No subscription needed: we only care whether the client has hydrated.
const subscribe = () => () => {};

// Server render and the hydration render return false, so server-rendered
// markup and the first client render always match. After hydration React
// re-renders with the client snapshot (true).
export function useIsHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
}
