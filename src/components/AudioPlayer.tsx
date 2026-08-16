import { useCallback, useRef, useState } from "react";
import { createParser } from "eventsource-parser";
import { Loader2, Pause, Play, Volume2 } from "lucide-react";

interface AudioPlayerProps {
  text: string;
  title: string;
  caption?: string;
}

export function AudioPlayer({ text, title, caption }: AudioPlayerProps) {
  const [state, setState] = useState<"idle" | "loading" | "playing">("idle");
  const [error, setError] = useState<string | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const stop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    if (ctxRef.current) {
      ctxRef.current.close().catch(() => {});
      ctxRef.current = null;
    }
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setState("idle");
  }, []);

  const fallback = useCallback(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) {
      setError("Audio playback is not available in this browser.");
      setState("idle");
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.82;
    utterance.pitch = 0.7;
    utterance.lang = "en";
    const voices = window.speechSynthesis.getVoices();
    const arabicVoice =
      voices.find((v) => /ar[-_]/i.test(v.lang) && /male|majed|maged|tarik/i.test(v.name)) ??
      voices.find((v) => /ar[-_]/i.test(v.lang));
    if (arabicVoice) utterance.voice = arabicVoice;
    utterance.onstart = () => setState("playing");
    utterance.onend = () => setState("idle");
    utterance.onerror = () => {
      setState("idle");
      setError("Playback failed. Please try again.");
    };
    window.speechSynthesis.speak(utterance);
  }, [text]);

  const play = useCallback(async () => {
    setError(null);
    setState("loading");

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) throw new Error(`TTS failed: ${res.status}`);

      const ctx = new AudioContext({ sampleRate: 24000 });
      ctxRef.current = ctx;
      if (ctx.state === "suspended") await ctx.resume().catch(() => {});

      let playhead = 0;
      let pending = new Uint8Array(0);
      let lastEnd = 0;

      const playChunk = (incoming: Uint8Array) => {
        const bytes = new Uint8Array(pending.length + incoming.length);
        bytes.set(pending);
        bytes.set(incoming, pending.length);
        const usable = bytes.length - (bytes.length % 2);
        pending = bytes.slice(usable);
        if (usable === 0) return;
        const samples = new Int16Array(bytes.buffer, 0, usable / 2);
        const floats = Float32Array.from(samples, (s) => s / 32768);
        const buffer = ctx.createBuffer(1, floats.length, 24000);
        buffer.copyToChannel(floats, 0);
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        if (playhead === 0) {
          playhead = ctx.currentTime + 0.08;
        } else {
          playhead = Math.max(playhead, ctx.currentTime);
        }
        source.start(playhead);
        playhead += buffer.duration;
        lastEnd = playhead;
        setState("playing");
      };

      const parser = createParser({
        onEvent(event) {
          let payload: { type: string; audio?: string };
          try {
            payload = JSON.parse(event.data);
          } catch {
            return;
          }
          if (payload.type !== "speech.audio.delta" || !payload.audio) return;
          const binary = atob(payload.audio);
          const bytes = new Uint8Array(binary.length);
          for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
          playChunk(bytes);
        },
      });

      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        parser.feed(value);
      }

      const remaining = Math.max(0, (lastEnd - ctx.currentTime) * 1000);
      window.setTimeout(() => {
        if (ctxRef.current === ctx) {
          setState("idle");
          ctx.close().catch(() => {});
          ctxRef.current = null;
        }
      }, remaining + 200);
    } catch (err) {
      if (controller.signal.aborted) return;
      fallback();
    }
  }, [text, fallback]);

  const active = state !== "idle";

  return (
    <div className="w-full rounded-xl border border-border bg-background p-4">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={active ? stop : play}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition hover:opacity-90"
          aria-label={active ? "Stop recitation" : "Play recitation"}
        >
          {state === "loading" ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : state === "playing" ? (
            <Pause className="h-5 w-5" />
          ) : (
            <Play className="h-5 w-5 pl-0.5" />
          )}
        </button>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-foreground">{title}</p>
          <p className="text-xs text-muted-foreground">
            {state === "loading"
              ? "Preparing the recitation..."
              : state === "playing"
                ? "Reciting the reflection and verse..."
                : (caption ?? "Tap play to listen")}
          </p>
        </div>

        <Volume2 className="hidden h-5 w-5 text-muted-foreground sm:block" />
      </div>

      {error && <p className="mt-3 text-xs text-destructive">{error}</p>}
    </div>
  );
}
