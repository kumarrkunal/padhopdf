"use client";

import React, { useEffect, useRef } from "react";
import { ParsedPDF } from "@/utils/pdfParser";

interface ReaderViewProps {
  pdf: ParsedPDF;
  currentIndex: number;
  onSentenceClick: (globalIndex: number) => void;
}

export function ReaderView({
  pdf,
  currentIndex,
  onSentenceClick,
}: ReaderViewProps) {
  const activeRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (activeRef.current) {
      activeRef.current.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, [currentIndex]);

  return (
    <div className="max-w-3xl mx-auto px-4 pt-8 pb-44 space-y-8">
      {pdf.pages.map((page) => (
        <article
          key={page.pageNumber}
          className="p-6 sm:p-10 rounded-2xl bg-white dark:bg-slate-900 shadow-sm border border-slate-200/80 dark:border-slate-800 transition-colors"
        >
          <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-100 dark:border-slate-800">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Page {page.pageNumber} of {pdf.totalPages}
            </span>
          </div>

          {page.sentences.length === 0 ? (
            <p className="italic text-sm text-slate-400 dark:text-slate-600">
              [No extractable text found on this page — it may be a scanned image.]
            </p>
          ) : (
            <p className="text-lg sm:text-[19px] leading-relaxed text-slate-800 dark:text-slate-200 font-normal">
              {page.sentences.map((sentence) => {
                const isActive = sentence.globalIndex === currentIndex;
                return (
                  <span
                    key={sentence.id}
                    ref={isActive ? activeRef : null}
                    onClick={() => onSentenceClick(sentence.globalIndex)}
                    title="Click to start reading from here"
                    className={`cursor-pointer rounded px-1 py-0.5 transition-colors duration-200 ${
                      isActive
                        ? "bg-amber-200/90 dark:bg-indigo-600/50 text-slate-950 dark:text-white font-medium shadow-xs"
                        : "hover:bg-slate-100 dark:hover:bg-slate-800/80"
                    }`}
                  >
                    {sentence.text}{" "}
                  </span>
                );
              })}
            </p>
          )}
        </article>
      ))}
    </div>
  );
}
