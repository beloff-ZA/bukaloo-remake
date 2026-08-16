import { Link } from "@tanstack/react-router";
import { BukaLogo } from "@/components/BukaLogo";
import { PhaseSelector } from "@/components/PhaseSelector";
import type { Phase } from "@/lib/ramadan-data";

interface RamadanHeaderProps {
  phase: Phase;
}

export function RamadanHeader({ phase }: RamadanHeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-night-border bg-[oklch(0.19_0.08_308_/_0.72)] backdrop-blur-xl">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-5">
        <Link to="/" className="flex items-center gap-3 transition-opacity hover:opacity-80">
          <BukaLogo className="h-9 w-auto sm:h-10" />
        </Link>

        <div className="flex items-center gap-3 sm:gap-6">
          <PhaseSelector phase={phase} />
        </div>
      </div>
    </header>
  );
}
