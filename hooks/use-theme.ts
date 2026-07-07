"use client";

import { useEffect, useState } from "react";

import { DEFAULT_THEME, type ThemeId } from "@/lib/themes";

const STORAGE_KEY = "as-if:theme";

export function useTheme() {
  const [theme, setThemeState] = useState<ThemeId>(DEFAULT_THEME);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY) as ThemeId | null;
      if (stored) setThemeState(stored);
    } catch {}
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  function setTheme(id: ThemeId) {
    setThemeState(id);
    try {
      window.localStorage.setItem(STORAGE_KEY, id);
    } catch {}
  }

  return { theme, setTheme };
}
