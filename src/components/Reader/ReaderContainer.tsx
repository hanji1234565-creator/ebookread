"use client";

import React, { useEffect, useMemo, useState } from "react";
import { loadItem, saveItem } from "@/src/lib/storage";

export type ReaderContainerProps = {
  children: React.ReactNode;
};

export default function ReaderContainer({ children }: ReaderContainerProps) {
  // Important: Do NOT read from localStorage during initial render (SSR) to avoid hydration mismatch.
  // Start with deterministic defaults that match on server and first client render.
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [fontSize, setFontSize] = useState<number>(16);
  const [searchQuery, setSearchQuery] = useState("");
  const [hydrated, setHydrated] = useState(false);

  // After mount, restore settings from localStorage and mark as hydrated.
  useEffect(() => {
    const storedTheme = loadItem<"light" | "dark">("reader_theme");
    const storedFontSize = loadItem<number>("reader_font_size");

    if (storedTheme === "light" || storedTheme === "dark") {
      setTheme(storedTheme);
    }
    if (typeof storedFontSize === "number" && !Number.isNaN(storedFontSize)) {
      setFontSize(storedFontSize);
    }

    setHydrated(true);
  }, []);

  // Apply theme class and persist theme only after hydration to keep server/client HTML consistent.
  useEffect(() => {
    if (!hydrated) return;
    saveItem("reader_theme", theme);
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle("dark", theme === "dark");
    }
  }, [theme, hydrated]);

  // Persist font size only after hydration.
  useEffect(() => {
    if (!hydrated) return;
    saveItem("reader_font_size", fontSize);
  }, [fontSize, hydrated]);

  // Compute container style from the current font size.
  const containerStyle = useMemo<React.CSSProperties>(() => ({
    fontSize: `${fontSize}px`,
  }), [fontSize]);

  // While waiting for hydration, render nothing (or a minimal fallback) so that the
  // server and the first client render match exactly and avoid hydration errors.
  if (!hydrated) {
    return null; // alternatively: return <div style={{ height: 1 }} />;
  }

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors">
      <div className="sticky top-0 z-10 bg-background/80 backdrop-blur border-b border-black/10 dark:border-white/15">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="text-sm">Theme:</span>
            <button
              className={`px-3 py-1 rounded border text-sm ${
                theme === "light"
                  ? "bg-foreground text-background"
                  : "hover:bg-black/5 dark:hover:bg-white/10"
              }`}
              onClick={() => setTheme("light")}
            >
              Light
            </button>
            <button
              className={`px-3 py-1 rounded border text-sm ${
                theme === "dark"
                  ? "bg-foreground text-background"
                  : "hover:bg-black/5 dark:hover:bg-white/10"
              }`}
              onClick={() => setTheme("dark")}
            >
              Dark
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm">Font:</span>
            <button
              className="px-2 py-1 rounded border text-sm hover:bg-black/5 dark:hover:bg-white/10"
              onClick={() => setFontSize((s) => Math.max(12, s - 1))}
              aria-label="Decrease font size"
            >
              A-
            </button>
            <button
              className="px-2 py-1 rounded border text-sm hover:bg-black/5 dark:hover:bg-white/10"
              onClick={() => setFontSize((s) => Math.min(28, s + 1))}
              aria-label="Increase font size"
            >
              A+
            </button>
          </div>

          <div className="flex items-center gap-2">
            <input
              className="px-3 py-1 rounded border text-sm min-w-[220px] bg-transparent"
              placeholder="Search (placeholder)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  // TODO: Integrate PDF/EPUB text extraction here
                  // For now, simply log the query
                  // eslint-disable-next-line no-console
                  console.log("Search query:", searchQuery);
                }
              }}
            />
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6" style={containerStyle}>
        {children}
      </div>
    </div>
  );
}
