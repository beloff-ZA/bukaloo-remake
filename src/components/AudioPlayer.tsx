"use client";

import { useState, useCallback } from "react";
import { Play, Pause, Volume2 } from "lucide-react";

interface AudioPlayerProps {
  text: string;
  title: string;
}

export function AudioPlayer({ text, title }: AudioPlayerProps) {
  const [speaking, setSpeaking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const speak = useCallback(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) {
      setError("Audio playback is not available in this browser.");
      return;
    }

    setError(null);
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    utterance.pitch = 1;
    utterance.lang = "en-ZA";
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => {
      setSpeaking(false);
      setError("Playback failed. Please try again.");
    };

    window.speechSynthesis.speak(utterance);
  }, [text]);

  const stop = useCallback(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  }, []);

  return (
    <div className="rounded-xl border border-border bg-background p-4">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={speaking ? stop : speak}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition hover:opacity-90"
          aria-label={speaking ? "Pause" : "Play"}
        >
          {speaking ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 pl-0.5" />}
        </button>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-foreground">{title}</p>
          <p className="text-xs text-muted-foreground">
            {speaking ? "Playing synthesised voice clip..." : "Tap play to listen"}
          </p>
        </div>

        <Volume2 className="hidden h-5 w-5 text-muted-foreground sm:block" />
      </div>

      {error && <p className="mt-3 text-xs text-destructive">{error}</p>}
    </div>
  );
}
