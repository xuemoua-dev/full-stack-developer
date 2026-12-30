"use client";

import { useCallback, useLayoutEffect, useSyncExternalStore } from "react";
import { barColors, THEME_STORAGE_KEY, type Theme } from "@/lib/theme";

// <html data-theme> is the source of truth. ThemeScript sets it before the
// first paint, and the 3D scene watches it too.
const getTheme = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  let bar = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (!bar) {
    bar = document.createElement("meta");
    bar.name = "theme-color";
    document.head.append(bar);
  }
  bar.content = barColors[theme];
}

function readStored(): Theme {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });

  // Another tab changed the theme.
  const onStorage = (event: StorageEvent) => {
    if (event.key === THEME_STORAGE_KEY) apply(readStored());
  };
  window.addEventListener("storage", onStorage);

  return () => {
    observer.disconnect();
    window.removeEventListener("storage", onStorage);
  };
}

export function useTheme() {
  const theme = useSyncExternalStore<Theme>(subscribe, getTheme, () => "dark");

  // The "not found" page is drawn by React alone, so ThemeScript does not run
  // there. A layout effect still comes before the first paint.
  useLayoutEffect(() => {
    if (!document.documentElement.dataset.theme) apply(readStored());
  }, []);

  const toggleTheme = useCallback(() => {
    const next: Theme = getTheme() === "dark" ? "light" : "dark";
    if (document.startViewTransition) document.startViewTransition(() => apply(next));
    else apply(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Storage can be blocked. The theme still changes for this visit.
    }
  }, []);

  return { theme, toggleTheme };
}
