"use client";

import { useTheme } from "next-themes";
import { Moon, Sun, Monitor } from "lucide-react";
import { useState, useEffect } from "react";

import { Button } from "@/components/ui/button";

type Theme = "light" | "dark" | "system";

const CYCLE: Record<Theme, Theme> = {
  light: "dark",
  dark: "system",
  system: "light",
};

const ICONS: Record<Theme, React.ReactElement> = {
  light: <Sun className="h-4 w-4" />,
  dark: <Moon className="h-4 w-4" />,
  system: <Monitor className="h-4 w-4" />,
};

const LABELS: Record<Theme, string> = {
  light: "Switch to dark mode",
  dark: "Switch to system theme",
  system: "Switch to light mode",
};

function isTheme(value: string): value is Theme {
  return value === "light" || value === "dark" || value === "system";
}

export function ThemeToggle(): React.ReactElement {
  const { theme = "system", setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  function handleToggle(): void {
    if (isTheme(theme)) setTheme(CYCLE[theme]);
  }

  // Only use resolvedTheme after mount to avoid hydration mismatch.
  const iconKey = mounted && resolvedTheme && isTheme(resolvedTheme) ? resolvedTheme : "system";
  const themeKey = isTheme(theme) ? theme : "system";

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={handleToggle}
      aria-label={LABELS[themeKey]}
    >
      {ICONS[iconKey]}
    </Button>
  );
}
