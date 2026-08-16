import { Link } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";

export function PostRamadan() {
  return (
    <div className="mx-auto w-full max-w-4xl space-y-8">
      <section className="rounded-3xl border border-night-border bg-white/[0.04] p-8 text-center sm:p-12">
        <Sparkles className="mx-auto h-10 w-10 text-accent" />
        <h2 className="mt-4 font-display text-2xl font-semibold text-gold-engraved sm:text-3xl">
          Eid Mubarak from Bu-ka
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-night-muted">
          Thank you for being part of our Ramadan journey. We hope the daily messages and sweet moments brought you closer to the people you love.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center justify-center rounded-full bg-accent px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-accent-foreground transition hover:opacity-90"
        >
          Visit Bu-ka Home
        </Link>
      </section>
    </div>
  );
}

