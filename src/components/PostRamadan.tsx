import { Link } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";

export function PostRamadan() {
  return (
    <div className="mx-auto w-full max-w-4xl space-y-8">
      <section className="rounded-2xl border border-border bg-card p-8 text-center shadow-sm sm:p-12">
        <Sparkles className="mx-auto h-10 w-10 text-accent" />
        <h2 className="mt-4 text-2xl font-semibold text-foreground sm:text-3xl">
          Eid Mubarak from Bu-ka
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-foreground/80">
          Thank you for being part of our Ramadan journey. We hope the daily messages and sweet moments brought you closer to the people you love.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-primary-foreground transition hover:opacity-90"
        >
          Visit Bu-ka Home
        </Link>
      </section>
    </div>
  );
}

