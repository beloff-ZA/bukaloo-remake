import { Link } from "@tanstack/react-router";
import { BukaLogo } from "@/components/BukaLogo";
import { PhaseSelector } from "@/components/PhaseSelector";
import type { Phase } from "@/lib/ramadan-data";

interface RamadanHeaderProps {
  phase: Phase;
}

export function RamadanHeader({ phase }: RamadanHeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-card/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-3 transition-opacity hover:opacity-80">
          <BukaLogo className="h-10 w-auto" />
          <span className="hidden text-xs font-medium uppercase tracking-[0.25em] text-foreground/80 sm:inline">
            QR Experience
          </span>
        </Link>

        <div className="flex items-center gap-3 sm:gap-6">
          <PhaseSelector phase={phase} />
        </div>
      </div>
    </header>
  );
}
