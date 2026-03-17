"use client";

/**
 * stores/ui-store.ts
 *
 * Zustand store for UI state (sidebar, theme, modals).
 * Zustand is used for CLIENT-SIDE UI state only.
 * Server state lives in TanStack Query; form state in react-hook-form.
 *
 * Rule of thumb:
 *   Server data   → TanStack Query
 *   Form state    → react-hook-form
 *   UI state      → Zustand
 *   URL state     → nuqs (searchParams)
 */

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface UIState {
  sidebarOpen: boolean;
  theme: "light" | "dark" | "system";
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  setTheme: (theme: UIState["theme"]) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      sidebarOpen: true,
      theme: "system",
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: "ui-preferences",
      // Only persist theme — sidebar state resets per session
      partialize: (state) => ({ theme: state.theme }),
    },
  ),
);
