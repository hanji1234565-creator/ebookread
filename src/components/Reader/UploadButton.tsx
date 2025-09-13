"use client";

import React from "react";

export type UploadButtonProps = {
  onSelect: (file: File) => void;
  accept?: string;
  label?: string;
  className?: string;
};

export default function UploadButton({
  onSelect,
  accept = "application/pdf,application/epub+zip,.pdf,.epub",
  label = "Upload file",
  className = "",
}: UploadButtonProps) {
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  return (
    <div className={`inline-flex items-center ${className}`}>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onSelect(f);
          // Clear value so selecting the same file again re-triggers onChange
          e.currentTarget.value = "";
        }}
      />
      <button
        type="button"
        className="px-3 py-1 rounded border text-sm hover:bg-black/5 dark:hover:bg-white/10"
        onClick={() => inputRef.current?.click()}
        aria-label={label}
      >
        {label}
      </button>
    </div>
  );
}
