import { useCallback, useEffect, useRef, useState } from "react";
import { createParser } from "eventsource-parser";
import { Loader2, Pause, Play, Volume2 } from "lucide-react";

interface AudioPlayerProps {
  text: string;
  title: string;
  caption?: string;
  segments?: { lang: "ar" | "en"; text: string }[];
  onPlay?: () => void;
  /** Attempt one audible autoplay on mount (QR entry only). */
  autoStart?: boolean;
  /** Called when the browser blocks audible autoplay. */
  onBlocked?: () => void;
  /** Increment to start playback from a parent control. */
  playSignal?: number;
}

export function AudioPlayer({
  text,
  title,
  caption,
  segments,
  onPlay,
  autoStart = false,
  onBlocked,
  playSignal = 0,
}: AudioPlayerProps) {
  const [state, setState] = useState<"idle" | "loading" | "playing">("idle");
  const [error, setError] = useState<string | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  /** True while an attempt is in flight — prevents overlapping voices. */
  const busyRef = useRef(false);
  /** Ensures `onPlay` (analytics) fires only once real playback has begun. */
  const announcedRef = useRef(false);

  const announcePlaying = useCallback(() => {
    setState("playing");
    if (announcedRef.current) return;
    announcedRef.current = true;
    onPlay?.();
  }, [onPlay]);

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
    busyRef.current = false;
    setState("idle");
  }, []);

  const fallback = useCallback((auto = false) => {
    if (typeof window === "undefined" || !window.speechSynthesis) {
      if (auto) onBlocked?.();
      else setError("Audio playback is not available in this browser.");
      busyRef.current = false;
      setState("idle");
      return;
    }
    const synth = window.speechSynthesis;
    synth.cancel();
    const voices = synth.getVoices();
    const arabicVoice =
      voices.find((v) => /^ar/i.test(v.lang) && /male|majed|maged|tarik|hamed/i.test(v.name)) ??
      voices.find((v) => /^ar/i.test(v.lang));
    const englishVoice =
      voices.find(
        (v) => /^en/i.test(v.lang) && /male|daniel|alex|fred|george|arthur|rishi/i.test(v.name),
      ) ?? voices.find((v) => /^en/i.test(v.lang));

    const parts = segments?.length ? segments : [{ lang: "en" as const, text }];
    const queue = parts.filter((p) => p.text?.trim());

    let index = 0;
    const speakNext = () => {
      const part = queue[index];
      if (!part) {
        busyRef.current = false;
        setState("idle");
        return;
      }
      index += 1;
      const utterance = new SpeechSynthesisUtterance(part.text);
      const isArabic = part.lang === "ar";
      utterance.lang = isArabic ? "ar-SA" : "en-GB";
      utterance.rate = isArabic ? 0.72 : 0.82;
      utterance.pitch = 0.7;
      const voice = isArabic ? (arabicVoice ?? englishVoice) : (englishVoice ?? arabicVoice);
      if (voice) utterance.voice = voice;
      utterance.onstart = () => announcePlaying();
      utterance.onend = () => window.setTimeout(speakNext, 350);
      utterance.onerror = () => {
        busyRef.current = false;
        setState("idle");
        setError("Playback failed. Please try again.");
      };
      synth.speak(utterance);
    };

    speakNext();
  }, [text, segments, onBlocked, announcePlaying]);

  const play = useCallback(async (options: { auto?: boolean } = {}) => {
    // One sequence at a time — no double playback or overlapping voices.
    if (busyRef.current) return;
    setError(null);

    // Autoplay policy check. When playback is blocked, resume() never settles
    // until a user gesture, so race it against a short timeout and fall back
    // to the visible "Tap to listen" control instantly.
    if (options.auto) {
      let blocked = true;
      let probe: AudioContext | null = null;
      try {
        probe = new AudioContext({ sampleRate: 24000 });
        if (probe.state !== "running") {
          await Promise.race([
            probe.resume().catch(() => {}),
            new Promise((resolve) => window.setTimeout(resolve, 250)),
          ]);
        }
        blocked = probe.state !== "running";
      } catch {
        blocked = true;
      } finally {
        probe?.close().catch(() => {});
      }
      if (blocked) {
        onBlocked?.();
        setState("idle");
        return;
      }
    }

    busyRef.current = true;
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
        announcePlaying();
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
          busyRef.current = false;
          setState("idle");
          ctx.close().catch(() => {});
          ctxRef.current = null;
        }
      }, remaining + 200);
    } catch (err) {
      if (controller.signal.aborted) {
        busyRef.current = false;
        return;
      }
      fallback(options.auto);
    }
  }, [text, fallback, announcePlaying, onBlocked]);

  const started = useRef(false);
  useEffect(() => {
    if (!autoStart || started.current) return;
    started.current = true;
    void play({ auto: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart]);

  const lastSignal = useRef(playSignal);
  useEffect(() => {
    if (playSignal === lastSignal.current) return;
    lastSignal.current = playSignal;
    if (playSignal > 0) void play();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playSignal]);

  const active = state !== "idle";

  return (
    <div className="w-full rounded-2xl border border-night-border bg-white/[0.04] p-4">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => (active ? stop() : void play())}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground transition hover:opacity-90"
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
          <p className="truncate text-sm font-medium text-night-fg">{title}</p>
          <p className="text-xs text-night-muted">
            {state === "loading"
              ? "Preparing today's prayer..."
              : state === "playing"
                ? "Voice-guided prayer and Quran reading..."
                : (caption ??
                  "Tap play for the opening invocation, guided prayer and Quran reading")}
          </p>
        </div>

        <Volume2 className="hidden h-5 w-5 text-night-muted sm:block" />
      </div>

      {error && <p className="mt-3 text-xs text-destructive">{error}</p>}
    </div>
  );
}
