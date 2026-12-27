"use client";

import { useEffect, useState } from "react";
import { Provider } from "react-redux";

import { makeStore, type AppStore } from "@/lib/store/store";
import {
  hydrateTheme,
  setTheme,
  type ThemeMode,
} from "@/lib/store/themeSlice";

const STORAGE_KEY = "arrab-theme";

function readStoredTheme(): ThemeMode | null {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === "dark" || value === "light" ? value : null;
  } catch {
    return null;
  }
}

function applyTheme(mode: ThemeMode) {
  const root = document.documentElement;
  root.classList.toggle("dark", mode === "dark");
  root.style.colorScheme = mode;
  const meta = document.querySelector<HTMLMetaElement>(
    'meta[name="theme-color"]',
  );
  if (meta) meta.content = mode === "dark" ? "#0a0a0a" : "#ffffff";
}

function ThemeSync({ store }: { store: AppStore }) {
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const stored = readStoredTheme();
    const initial: ThemeMode =
      stored ?? (media.matches ? "dark" : "light");

    applyTheme(initial);
    store.dispatch(hydrateTheme(initial));

    const unsubscribe = store.subscribe(() => {
      const mode = store.getState().theme.mode;
      applyTheme(mode);
      try {
        window.localStorage.setItem(STORAGE_KEY, mode);
      } catch {
        // Storage can be unavailable in private browsing; state still works.
      }
    });

    function onSystemChange(event: MediaQueryListEvent) {
      if (readStoredTheme()) return;
      store.dispatch(setTheme(event.matches ? "dark" : "light"));
      applyTheme(event.matches ? "dark" : "light");
    }

    media.addEventListener("change", onSystemChange);

    return () => {
      unsubscribe();
      media.removeEventListener("change", onSystemChange);
    };
  }, [store]);

  return null;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [store] = useState(() => makeStore());

  return (
    <Provider store={store}>
      <ThemeSync store={store} />
      {children}
    </Provider>
  );
}
