"use client";

import React, { useState, useRef } from "react";
import { UploadCloud, FileText, Loader2 } from "lucide-react";

interface DropzoneProps {
  onFileSelect: (file: File) => void;
  isLoading: boolean;
  error: string | null;
}

export function Dropzone({ onFileSelect, isLoading, error }: DropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type === "application/pdf") {
      onFileSelect(file);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileSelect(file);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[65vh] px-4">
      <div
        onClick={() => !isLoading && inputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`w-full max-w-xl p-10 rounded-2xl border-2 border-dashed transition-all cursor-pointer text-center ${
          isDragging
            ? "border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/30 scale-[1.01]"
            : "border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-indigo-400 dark:hover:border-indigo-500"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          onChange={handleChange}
          className="hidden"
          disabled={isLoading}
        />

        {isLoading ? (
          <div className="flex flex-col items-center gap-3 py-6">
            <Loader2 className="w-12 h-12 text-indigo-600 dark:text-indigo-400 animate-spin" />
            <p className="text-lg font-medium text-slate-800 dark:text-slate-100">
              Extracting and cleaning PDF text...
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Everything runs locally in your browser.
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 py-4">
            <div className="p-4 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
              <UploadCloud className="w-10 h-10" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
                Drop your PDF here, or click to browse
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                100% private client-side parsing &amp; text-to-speech playback
              </p>
            </div>
            <div className="inline-flex items-center gap-2 px-4 py-2 mt-2 text-xs font-medium rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              <FileText className="w-4 h-4" />
              Supports .PDF documents
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-4 p-4 max-w-xl w-full rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm text-center">
          {error}
        </div>
      )}
    </div>
  );
}
