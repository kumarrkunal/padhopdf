"use client";

import React, { useState, useEffect } from "react";
import { BookOpen, Moon, Sun, FileUp } from "lucide-react";
import { parsePDFFile, ParsedPDF } from "@/utils/pdfParser";
import { useTTS } from "@/hooks/useTTS";
import { Dropzone } from "@/components/Dropzone";
import { ReaderView } from "@/components/ReaderView";
import { ControlBar } from "@/components/ControlBar";

export default function HomePage() {
  const [pdfData, setPdfData] = useState<ParsedPDF | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [darkMode]);

  const sentences = pdfData?.allSentences || [];
  const tts = useTTS(sentences);

  const handleFileSelect = async (file: File) => {
    setIsLoading(true);
    setError(null);
    tts.stop();

    try {
      const parsed = await parsePDFFile(file);
      if (parsed.allSentences.length === 0) {
        setError(
          "No readable text was found in this PDF. It may consist solely of scanned images."
        );
        setPdfData(null);
      } else {
        setPdfData(parsed);
      }
    } catch (err) {
      console.error(err);
      setError("Failed to parse the PDF. Please try another valid PDF file.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetDocument = () => {
    tts.stop();
    setPdfData(null);
    setError(null);
  };

  const currentPage = sentences[tts.currentIndex]?.pageNumber || 1;

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-600 text-white">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-base sm:text-lg tracking-tight">
                PDF Voice Reader
              </h1>
              {pdfData && (
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[180px] sm:max-w-xs">
                  {pdfData.fileName}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {pdfData && (
              <button
                onClick={handleResetDocument}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                <FileUp className="w-4 h-4" />
                <span>Upload New PDF</span>
              </button>
            )}

            <button
              onClick={() => setDarkMode((prev) => !prev)}
              aria-label="Toggle Dark Mode"
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              {darkMode ? (
                <Sun className="w-5 h-5 text-amber-400" />
              ) : (
                <Moon className="w-5 h-5 text-slate-700" />
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {!pdfData ? (
          <Dropzone
            onFileSelect={handleFileSelect}
            isLoading={isLoading}
            error={error}
          />
        ) : (
          <>
            <ReaderView
              pdf={pdfData}
              currentIndex={tts.currentIndex}
              onSentenceClick={(idx) => tts.play(idx)}
            />
            <ControlBar
              isPlaying={tts.isPlaying}
              isPaused={tts.isPaused}
              onPlay={() => tts.play()}
              onPause={tts.pause}
              onStop={tts.stop}
              onSkipBack={tts.skipBackward}
              onSkipForward={tts.skipForward}
              voices={tts.voices}
              selectedVoiceURI={tts.selectedVoiceURI}
              onVoiceChange={tts.updateVoice}
              rate={tts.rate}
              onRateChange={tts.updateRate}
              pitch={tts.pitch}
              onPitchChange={tts.updatePitch}
              currentIndex={tts.currentIndex}
              totalSentences={sentences.length}
              currentPage={currentPage}
              totalPages={pdfData.totalPages}
            />
          </>
        )}
      </main>
    </div>
  );
}
