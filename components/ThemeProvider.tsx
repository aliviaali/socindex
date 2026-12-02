"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

type Theme = "light" | "dark";
const STORAGE_KEY = "theme"; // sama dengan next-themes, jadi pilihan pengunjung lama tetap terbaca

/**
 * Script kecil yang dijalankan SEBELUM halaman tampil (dipasang di <head> pada app/[lang]/layout.tsx)
 * supaya tidak ada kedipan terang → gelap. Ini sengaja BUKAN di dalam komponen client
 * karena React 19 memberi peringatan "script tag while rendering React component".
 */
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${STORAGE_KEY}");var d=t==="dark";var e=document.documentElement;e.classList.toggle("dark",d);e.style.colorScheme=d?"dark":"light";}catch(_){}})();`;

type Ctx = { theme: Theme; resolvedTheme: Theme; setTheme: (t: Theme) => void };
const ThemeCtx = createContext<Ctx>({ theme: "light", resolvedTheme: "light", setTheme: () => {} });

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("light");

  // sinkronkan state dengan class yang sudah dipasang script di <head>
  useEffect(() => {
    setThemeState(document.documentElement.classList.contains("dark") ? "dark" : "light");
  }, []);

  const setTheme = useCallback((next: Theme) => {
    const root = document.documentElement;
    // matikan transisi sesaat agar semua warna berganti serentak
    const style = document.createElement("style");
    style.appendChild(document.createTextNode("*,*::before,*::after{transition:none!important}"));
    document.head.appendChild(style);
    root.classList.toggle("dark", next === "dark");
    root.style.colorScheme = next;
    void window.getComputedStyle(document.body);
    setTimeout(() => style.remove(), 1);
    try { localStorage.setItem(STORAGE_KEY, next); } catch {}
    setThemeState(next);
  }, []);

  const value = useMemo(() => ({ theme, resolvedTheme: theme, setTheme }), [theme, setTheme]);
  return <ThemeCtx.Provider value={value}>{children}</ThemeCtx.Provider>;
}

export const useTheme = () => useContext(ThemeCtx);
