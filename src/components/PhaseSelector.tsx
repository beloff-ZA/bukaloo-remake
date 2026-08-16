import { Link } from "@tanstack/react-router";
import { PHASE_LABELS, type Phase } from "@/lib/ramadan-data";

interface PhaseSelectorProps {
  phase: Phase;
}

const phases: Phase[] = ["pre", "during", "post"];

export function PhaseSelector({ phase }: PhaseSelectorProps) {
  return (
    <nav aria-label="Experience phase" className="flex items-center rounded-full border border-border bg-background p-1">
      {phases.map((p) => {
        const active = p === phase;
        return (
          <Link
            key={p}
            to="/ramadan"
            search={{ phase: p }}
            className={`rounded-full px-2.5 py-1.5 text-[10px] font-medium uppercase tracking-wider transition sm:px-4 sm:text-xs ${
              active
                ? "bg-primary text-primary-foreground"
                : "text-foreground/70 hover:bg-accent/50 hover:text-foreground"
            }`}
          >
            {PHASE_LABELS[p]}
          </Link>
        );
      })}
    </nav>
  );
}
