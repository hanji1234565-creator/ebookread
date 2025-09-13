"use client";

import React from "react";

export type TOCProps = {
  items?: Array<{ id: string; title: string; page?: number }>;
  onNavigate?: (page: number) => void;
};

export default function TOC({ items = [], onNavigate }: TOCProps) {
  if (!items.length) {
    return (
      <div className="text-sm text-black/60 dark:text-white/60">
        Table of contents will appear here when available.
      </div>
    );
  }
  return (
    <nav className="space-y-1">
      {items.map((it) => (
        <button
          key={it.id}
          className="block w-full text-left px-2 py-1 rounded hover:bg-black/5 dark:hover:bg-white/10"
          onClick={() => it.page != null && onNavigate?.(it.page)}
        >
          {it.title}
        </button>
      ))}
    </nav>
  );
}
