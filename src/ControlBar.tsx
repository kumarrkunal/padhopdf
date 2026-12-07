"use client";

import React, { useMemo } from "react";
import {
  Play,
  Pause,
  Square,
  SkipBack,
  SkipForward,
  Volume2,
  Gauge,
  Sliders,
} from "lucide-react";

interface ControlBarProps {
  isPlaying: boolean;
  isPaused: boolean;
  onPlay: () => void;
  onPause: () => void;
  onStop: () => void;
  onSkipBack: () => void;
  onSkipForward: () => void;
  voices: SpeechSynthesisVoice[];
  selectedVoiceURI: string;
  onVoiceChange: (uri: string) => void;
  rate: number;
  onRateChange: (rate: number) => void;
  pitch: number;
  onPitchChange: (pitch: number) => void;
  currentIndex: number;
  totalSentences: number;
  currentPage: number;
  totalPages: number;
}

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5, 2];

export function ControlBar({
  isPlaying,
  isPaused,
  onPlay,
  onPause,
  onStop,
  onSkipBack,
  onSkipForward,
  voices,
  selectedVoiceURI,
  onVoiceChange,
  rate,
  onRateChange,
  pitch,
  onPitchChange,
  currentIndex,
  totalSentences,
  currentPage,
  totalPages,
}: ControlBarProps) {
  const progressPercent =
    totalSentences > 0
      ? Math.min(100, Math.round(((currentIndex + 1) / totalSentences) * 100))
      : 0;

  const groupedVoices = useMemo(() => {
    const groups: Record<string, SpeechSynthesisVoice[]> = {};
    voices.forEach((voice) => {
      const lang = voice.lang || "Other";
      if (!groups[lang]) groups[lang] = [];
      groups[lang].push(voice);
    });
    return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
  }, [voices]);

  return (
    <div className="fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 shadow-lg">
      <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800">
        <div
          className="h-full bg-indigo-600 dark:bg-indigo-500 transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col lg:flex-row items-center justify-between gap-4">
        <div className="flex items-center justify-between w-full lg:w-auto gap-4 text-xs font-medium text-slate-600 dark:text-slate-400">
          <span>
            Page <strong className="text-slate-900 dark:text-white">{currentPage}</strong> / {totalPages}
          </span>
          <span>•</span>
          <span>
            Sentence <strong className="text-slate-900 dark:text-white">{currentIndex + 1}</strong> / {totalSentences} ({progressPercent}%)
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onSkipBack}
            disabled={currentIndex === 0}
            title="Previous Sentence"
            className="p-2.5 rounded-full text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 transition"
          >
            <SkipBack className="w-5 h-5" />
          </button>

          {isPlaying ? (
            <button
              onClick={onPause}
              title="Pause"
              className="p-3.5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white shadow-md transition"
            >
              <Pause className="w-6 h-6 fill-current" />
            </button>
          ) : (
            <button
              onClick={onPlay}
              title={isPaused ? "Resume" : "Play"}
              className="p-3.5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white shadow-md transition"
            >
              <Play className="w-6 h-6 fill-current ml-0.5" />
            </button>
          )}

          <button
            onClick={onStop}
            title="Stop & Reset"
            className="p-2.5 rounded-full text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <Square className="w-5 h-5" />
          </button>

          <button
            onClick={onSkipForward}
            disabled={currentIndex >= totalSentences - 1}
            title="Next Sentence"
            className="p-2.5 rounded-full text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 transition"
          >
            <SkipForward className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 w-full lg:w-auto">
          <div className="flex items-center gap-1.5">
            <Volume2 className="w-4 h-4 text-slate-500" />
            <select
              value={selectedVoiceURI}
              onChange={(e) => onVoiceChange(e.target.value)}
              aria-label="Select Voice"
              className="max-w-[180px] sm:max-w-[220px] text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {groupedVoices.map(([lang, langVoices]) => (
                <optgroup key={lang} label={lang}>
                  {langVoices.map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
            <Gauge className="w-3.5 h-3.5 text-slate-500 ml-1 mr-0.5" />
            {SPEED_OPTIONS.map((spd) => (
              <button
                key={spd}
                onClick={() => onRateChange(spd)}
                className={`px-2 py-0.5 text-xs font-medium rounded-md transition ${
                  rate === spd
                    ? "bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
            <Sliders className="w-3.5 h-3.5 text-slate-500" />
            <span>Pitch: {pitch.toFixed(1)}</span>
            <input
              type="range"
              min="0.5"
              max="2.0"
              step="0.1"
              value={pitch}
              onChange={(e) => onPitchChange(parseFloat(e.target.value))}
              aria-label="Voice Pitch"
              className="w-16 accent-indigo-600 cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
