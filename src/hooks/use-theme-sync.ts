"use client";

/**
 * hooks/use-theme-sync.ts
 *
 * Keeps the Zustand ui-store theme preference in sync with next-themes.
 * Call this once inside a top-level Client Component (e.g. Providers).
 *
 * Why both? next-themes owns the actual <html class> and SSR logic.
 * The Zustand store is the source of truth for the rest of the app
 * (e.g. a settings page that reads the current theme preference).
 */

import { useEffect } from "react";

import { useTheme } from "next-themes";

import { useUIStore } from "@/stores/ui-store";

export function useThemeSync(): void {
  const { theme } = useTheme();
  const setTheme = useUIStore((s) => s.setTheme);

  useEffect(() => {
    if (theme === "light" || theme === "dark" || theme === "system") {
      setTheme(theme);
    }
  }, [theme, setTheme]);
}
