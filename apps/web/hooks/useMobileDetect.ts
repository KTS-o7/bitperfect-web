"use client";

import { useCallback, useSyncExternalStore } from "react";
import { useIsHydrated } from "./useIsHydrated";

const MOBILE_BREAKPOINT = 1024; // lg breakpoint

function subscribeToResize(callback: () => void) {
  window.addEventListener("resize", callback);
  return () => {
    window.removeEventListener("resize", callback);
  };
}

function getViewportWidth() {
  return window.innerWidth;
}

function getServerViewportWidth() {
  return 0;
}

export function useMobileDetect() {
  const width = useSyncExternalStore(
    subscribeToResize,
    getViewportWidth,
    getServerViewportWidth
  );
  const isClient = useIsHydrated();

  return {
    isMobile: isClient && width < MOBILE_BREAKPOINT,
    isClient,
  };
}

export function useMediaQuery(query: string) {
  const subscribe = useCallback(
    (callback: () => void) => {
      const mediaQuery = window.matchMedia(query);
      mediaQuery.addEventListener("change", callback);
      return () => {
        mediaQuery.removeEventListener("change", callback);
      };
    },
    [query]
  );

  const getSnapshot = useCallback(
    () => window.matchMedia(query).matches,
    [query]
  );

  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}
