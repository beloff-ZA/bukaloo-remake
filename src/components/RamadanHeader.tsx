import { Link } from "@tanstack/react-router";
import { BukaLogo } from "@/components/BukaLogo";
import type { PublicPhase } from "@/lib/schedule";

interface RamadanHeaderProps {
  phase: PublicPhase;
  dayNumber: number | null;
}

const STATUS: Record<PublicPhase, string> = {
  pre: "Journey locked",
  during: "Ramadan live",
  post: "Ramadan complete",
};

export function RamadanHeader({ phase, dayNumber }: RamadanHeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-night-border bg-[oklch(0.19_0.08_308_/_0.72)] backdrop-blur-xl">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-5">
        <Link to="/" className="flex items-center gap-3 transition-opacity hover:opacity-80">
          <BukaLogo className="h-9 w-auto sm:h-10" />
        </Link>

        <span
          aria-live="polite"
          className="rounded-full border border-night-border bg-white/[0.05] px-3 py-1.5 text-[10px] font-medium uppercase tracking-wider text-night-muted sm:px-4 sm:text-xs"
        >
          {phase === "during" && dayNumber ? `Day ${dayNumber} of the fast` : STATUS[phase]}
        </span>
      </div>
    </header>
  );
}
