import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Sparkles } from "lucide-react";
import { getAmeen, sayAmeen } from "@/lib/public.functions";
import { track, visitorId } from "@/lib/analytics";

/** "0 people said Ameen" / "1 person said Ameen" / "N people said Ameen". */
function countLabel(count: number): string {
  if (count <= 0) return "Be the first to say Ameen";
  return `${count.toLocaleString("en-GB")} ${count === 1 ? "person" : "people"} said Ameen`;
}

export function AmeenButton({ contentItemId }: { contentItemId: string }) {
  const [count, setCount] = useState(0);
  const [reacted, setReacted] = useState(false);
  const [pulse, setPulse] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const busy = useRef(false);

  useEffect(() => {
    let active = true;
    setCount(0);
    setReacted(false);
    setStatus(null);
    void getAmeen({ data: { contentItemId, visitorId: visitorId() } })
      .then((state) => {
        if (!active) return;
        setCount(state.count);
        setReacted(state.reacted);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [contentItemId]);

  const onSay = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setPulse(true);
    window.setTimeout(() => setPulse(false), 700);

    if (reacted) {
      setStatus("Already acknowledged");
      busy.current = false;
      return;
    }

    // Optimistic — the server remains authoritative for the unique count.
    setReacted(true);
    setCount((c) => c + 1);
    setStatus("Ameen added");
    track("ameen", { key: `ameen-${contentItemId}` });

    try {
      const state = await sayAmeen({ data: { contentItemId, visitorId: visitorId() } });
      setCount(state.count);
      setReacted(state.reacted);
      if (state.alreadyReacted) setStatus("Already acknowledged");
    } catch {
      /* keep the optimistic acknowledgement; the count refreshes on next load */
    } finally {
      busy.current = false;
    }
  }, [contentItemId, reacted]);

  return (
    <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:items-center sm:gap-4">
      <button
        type="button"
        onClick={() => void onSay()}
        aria-label="Say Ameen for today's closing dua."
        aria-pressed={reacted}
        className={`group inline-flex items-center gap-2 rounded-full border px-6 py-2.5 text-sm font-medium tracking-wide transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
          reacted
            ? "border-accent/70 bg-accent/15 text-accent"
            : "border-accent/40 bg-white/[0.04] text-night-fg/90 hover:border-accent/70 hover:bg-accent/10 hover:text-accent"
        } ${pulse ? "scale-[1.04] shadow-[0_0_28px_rgba(212,175,55,0.35)]" : "scale-100"}`}
      >
        {reacted ? (
          <Check className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
        ) : (
          <Sparkles className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
        )}
        Ameen
      </button>
      <p className="text-[13px] text-night-muted" aria-live="polite">
        {countLabel(count)}
        {status ? <span className="ml-2 text-accent/90">· {status}</span> : null}
      </p>
    </div>
  );
}
