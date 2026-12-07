"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { SentenceItem } from "@/utils/pdfParser";

export function useTTS(sentences: SentenceItem[]) {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string>("");
  const [rate, setRate] = useState<number>(1);
  const [pitch, setPitch] = useState<number>(1);

  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  const isPlayingRef = useRef(false);
  const currentIndexRef = useRef(0);
  const rateRef = useRef(rate);
  const pitchRef = useRef(pitch);
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const sentencesRef = useRef<SentenceItem[]>(sentences);

  useEffect(() => {
    sentencesRef.current = sentences;
    setCurrentIndex(0);
    currentIndexRef.current = 0;
    stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sentences]);

  useEffect(() => {
    rateRef.current = rate;
  }, [rate]);

  useEffect(() => {
    pitchRef.current = pitch;
  }, [pitch]);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    const loadVoices = () => {
      const available = window.speechSynthesis.getVoices();
      if (available.length > 0) {
        setVoices(available);
        setSelectedVoiceURI((prev) => {
          if (prev && available.some((v) => v.voiceURI === prev)) return prev;
          const defaultEn =
            available.find((v) => v.lang.startsWith("en") && v.default) ||
            available.find((v) => v.lang.startsWith("en")) ||
            available[0];
          return defaultEn?.voiceURI || "";
        });
      }
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  useEffect(() => {
    voiceRef.current =
      voices.find((v) => v.voiceURI === selectedVoiceURI) || null;
  }, [selectedVoiceURI, voices]);

  useEffect(() => {
    if (!isPlaying || isPaused) return;
    const interval = setInterval(() => {
      if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
        window.speechSynthesis.pause();
        window.speechSynthesis.resume();
      }
    }, 10000);
    return () => clearInterval(interval);
  }, [isPlaying, isPaused]);

  const speakSentence = useCallback((index: number) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    const list = sentencesRef.current;
    if (index < 0 || index >= list.length) {
      isPlayingRef.current = false;
      setIsPlaying(false);
      setIsPaused(false);
      return;
    }

    window.speechSynthesis.cancel();

    const sentence = list[index];
    const utterance = new SpeechSynthesisUtterance(sentence.text);

    if (voiceRef.current) {
      utterance.voice = voiceRef.current;
    }
    utterance.rate = rateRef.current;
    utterance.pitch = pitchRef.current;

    utterance.onstart = () => {
      setCurrentIndex(index);
      currentIndexRef.current = index;
      setIsPlaying(true);
      setIsPaused(false);
    };

    utterance.onend = () => {
      if (isPlayingRef.current) {
        const nextIdx = index + 1;
        if (nextIdx < sentencesRef.current.length) {
          speakSentence(nextIdx);
        } else {
          isPlayingRef.current = false;
          setIsPlaying(false);
          setIsPaused(false);
        }
      }
    };

    utterance.onerror = (e) => {
      if (e.error === "canceled" || e.error === "interrupted") return;
      console.error("TTS Error:", e.error);
      isPlayingRef.current = false;
      setIsPlaying(false);
      setIsPaused(false);
    };

    window.speechSynthesis.speak(utterance);
  }, []);

  const play = useCallback(
    (startIndex?: number) => {
      const targetIndex =
        typeof startIndex === "number" ? startIndex : currentIndexRef.current;

      if (isPaused && typeof startIndex !== "number") {
        window.speechSynthesis.resume();
        isPlayingRef.current = true;
        setIsPlaying(true);
        setIsPaused(false);
        return;
      }

      isPlayingRef.current = true;
      speakSentence(targetIndex);
    },
    [isPaused, speakSentence]
  );

  const pause = useCallback(() => {
    if (typeof window === "undefined") return;
    window.speechSynthesis.pause();
    isPlayingRef.current = false;
    setIsPaused(true);
    setIsPlaying(false);
  }, []);

  const stop = useCallback(() => {
    if (typeof window === "undefined") return;
    isPlayingRef.current = false;
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
    setCurrentIndex(0);
    currentIndexRef.current = 0;
  }, []);

  const skipForward = useCallback(() => {
    const nextIdx = Math.min(
      currentIndexRef.current + 1,
      sentencesRef.current.length - 1
    );
    setCurrentIndex(nextIdx);
    currentIndexRef.current = nextIdx;
    if (isPlayingRef.current || isPaused) {
      isPlayingRef.current = true;
      speakSentence(nextIdx);
    }
  }, [isPaused, speakSentence]);

  const skipBackward = useCallback(() => {
    const prevIdx = Math.max(currentIndexRef.current - 1, 0);
    setCurrentIndex(prevIdx);
    currentIndexRef.current = prevIdx;
    if (isPlayingRef.current || isPaused) {
      isPlayingRef.current = true;
      speakSentence(prevIdx);
    }
  }, [isPaused, speakSentence]);

  const updateVoice = (uri: string) => {
    setSelectedVoiceURI(uri);
    voiceRef.current = voices.find((v) => v.voiceURI === uri) || null;
    if (isPlayingRef.current) {
      speakSentence(currentIndexRef.current);
    }
  };

  const updateRate = (newRate: number) => {
    setRate(newRate);
    rateRef.current = newRate;
    if (isPlayingRef.current) {
      speakSentence(currentIndexRef.current);
    }
  };

  const updatePitch = (newPitch: number) => {
    setPitch(newPitch);
    pitchRef.current = newPitch;
    if (isPlayingRef.current) {
      speakSentence(currentIndexRef.current);
    }
  };

  return {
    voices,
    selectedVoiceURI,
    updateVoice,
    rate,
    updateRate,
    pitch,
    updatePitch,
    currentIndex,
    isPlaying,
    isPaused,
    play,
    pause,
    stop,
    skipForward,
    skipBackward,
  };
}
