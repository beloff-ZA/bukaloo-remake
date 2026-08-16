import { Link } from "@tanstack/react-router";
import { PHASE_LABELS, type Phase } from "@/lib/ramadan-data";

interface PhaseSelectorProps {
  phase: Phase;
}

const phases: Phase[] = ["during", "post"];

export function PhaseSelector({ phase }: PhaseSelectorProps) {
  return (
    <nav aria-label="Experience phase" className="flex items-center rounded-full border border-night-border bg-white/[0.05] p-1">
      {phases.map((p) => {
        const active = p === phase;
        return (
          <Link
            key={p}
            to="/ramadan"
            search={{ phase: p }}
            className={`rounded-full px-2.5 py-1.5 text-[10px] font-medium uppercase tracking-wider transition sm:px-4 sm:text-xs ${
              active
                ? "bg-accent text-accent-foreground"
                : "text-night-muted hover:bg-white/10 hover:text-night-fg"
            }`}
          >
            {PHASE_LABELS[p]}
          </Link>
        );
      })}
    </nav>
  );
}
