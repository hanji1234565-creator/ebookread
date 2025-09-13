"use client";

import React from "react";
import ReaderContainer from "@/src/components/Reader/ReaderContainer";
import PageView from "@/src/components/Reader/PageView";
import ProgressBar from "@/src/components/Reader/ProgressBar";
import { loadItem, saveItem } from "@/src/lib/storage";
import UploadButton from "@/src/components/Reader/UploadButton";

export default function ReaderPage() {
  const [file, setFile] = React.useState<string | File | Blob | null>(null);
  const [fileId, setFileId] = React.useState<string | null>(null);
  const [page, setPage] = React.useState<number>(1);
  const [numPages, setNumPages] = React.useState<number>(0);

  // Build a stable ID per file to persist reading progress
  const getFileId = React.useCallback((f: typeof file): string | null => {
    if (!f) return null;
    if (typeof f === "string") return `url:${f}`;
    if (f instanceof File) return `file:${f.name}:${f.size}:${f.lastModified}`;
    // Blob without name: best-effort unique-ish key
    return `blob:${f.size ?? ""}`;
  }, []);

  // Load progress when a new file is selected
  React.useEffect(() => {
    if (!fileId) return;
    const saved = loadItem<number>(`progress:${fileId}`);
    setPage(typeof saved === "number" && saved > 0 ? saved : 1);
  }, [fileId]);

  // Save progress per file as page changes
  React.useEffect(() => {
    if (!fileId) return;
    saveItem(`progress:${fileId}`, page);
  }, [page, fileId]);

  // Keyboard navigation
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setPage((p) => Math.min(numPages || Infinity, p + 1));
      if (e.key === "ArrowLeft") setPage((p) => Math.max(1, p - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [numPages]);

  return (
    <ReaderContainer>
      <div className="space-y-4">
        <div className="flex items-center gap-3 flex-wrap">
          <UploadButton
            onSelect={(f) => {
              setFile(f);
              const id = getFileId(f);
              setFileId(id);
              // eslint-disable-next-line no-console
              console.log("Uploaded:", f.name);
              setNumPages(0);
            }}
          />

          <div className="flex items-center gap-2">
            <button
              className="px-3 py-1 rounded border text-sm hover:bg-black/5 dark:hover:bg-white/10"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Prev
            </button>
            <button
              className="px-3 py-1 rounded border text-sm hover:bg-black/5 dark:hover:bg-white/10"
              onClick={() => setPage((p) => Math.min(numPages || Infinity, p + 1))}
            >
              Next
            </button>
            <span className="text-sm opacity-75">
              Page {page} {numPages ? `of ${numPages}` : ""}
            </span>
          </div>
        </div>

        <ProgressBar current={page} total={numPages || 0} />

        <PageView file={file} pageNumber={page} onLoadSuccess={setNumPages} />
      </div>
    </ReaderContainer>
  );
}
