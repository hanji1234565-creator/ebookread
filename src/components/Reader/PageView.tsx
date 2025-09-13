"use client";

import * as React from "react";
import dynamic from "next/dynamic";

// Use the base react-pdf entry and manually configure the worker to ensure version match
const PDFDocument = dynamic(() => import("react-pdf").then((m) => m.Document), { ssr: false });
const PDFPage = dynamic(() => import("react-pdf").then((m) => m.Page), { ssr: false });

export type PageViewProps = {
  file: string | File | Blob | null;
  pageNumber: number;
  onLoadSuccess?: (numPages: number) => void;
};

export default function PageView({ file, pageNumber, onLoadSuccess }: PageViewProps) {
  // ALL HOOKS MUST BE AT THE TOP - NO CONDITIONAL HOOKS!
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const [width, setWidth] = React.useState<number>(800);
  const [error, setError] = React.useState<string | null>(null);

  // Convert File/Blob to a blob URL for more robust loading across environments
  const blobUrl = React.useMemo(() => {
    if (!file) return null;
    if (typeof file === "string") return file;
    if (file instanceof Blob || file instanceof File) {
      return URL.createObjectURL(file);
    }
    return null;
  }, [file]);

  // Configure pdf.js worker to ensure API and Worker use the same version (4.8.69)
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    (async () => {
      try {
        const { pdfjs } = await import("react-pdf");
        // Force the worker to use the same pdfjs-dist version we have installed
        pdfjs.GlobalWorkerOptions.workerSrc = new URL(
          "pdfjs-dist/build/pdf.worker.min.mjs",
          import.meta.url
        ).toString();
      } catch (e) {
        console.warn("Failed to configure pdf.js worker:", e);
      }
    })();
  }, []);

  // ResizeObserver for responsive width
  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.floor(entry.contentRect.width);
        // Keep a comfortable max page width for readability
        setWidth(Math.max(280, Math.min(900, w)));
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Cleanup blob URL when component unmounts or file changes
  React.useEffect(() => {
    return () => {
      if (blobUrl && blobUrl.startsWith("blob:")) {
        URL.revokeObjectURL(blobUrl);
      }
    };
  }, [blobUrl]);

  // Early returns AFTER all hooks
  if (!file) {
    return (
      <div className="text-sm text-black/60 dark:text-white/60">
        No file selected. Try uploading a PDF or place a file at <code>/public/sample.pdf</code> and refresh.
      </div>
    );
  }

  const isPdf = (() => {
    if (typeof file === "string") return file.toLowerCase().endsWith(".pdf");
    if (file instanceof File) return file.type === "application/pdf" || file.name?.toLowerCase().endsWith(".pdf");
    return false; // Blob without a type/name is ambiguous
  })();

  if (!isPdf) {
    return (
      <div className="text-sm text-black/60 dark:text-white/60">
        This file is not a PDF. EPUB support is coming soon. For now, please upload a PDF.
      </div>
    );
  }

  return (
    <div ref={containerRef} className="flex w-full justify-center">
      {/* @ts-expect-error: react-pdf types can be ESM-quirky with dynamic import; runtime is correct. */}
      <PDFDocument
        file={blobUrl || file}
        onLoadSuccess={(info: { numPages: number }) => {
          setError(null);
          onLoadSuccess?.(info.numPages);
        }}
        onLoadError={(err: unknown) => {
          // eslint-disable-next-line no-console
          console.error("Failed to load PDF:", err);
          setError("Failed to load PDF. Please ensure the file is not corrupted.");
        }}
        loading={<div className="text-sm opacity-75">Loading document…</div>}
      >
        {error ? (
          <div className="text-sm text-red-600 dark:text-red-400">{error}</div>
        ) : (
          // @ts-expect-error see comment above
          <PDFPage pageNumber={pageNumber} width={width} renderAnnotationLayer={false} renderTextLayer={false} />
        )}
      </PDFDocument>
    </div>
  );
}
