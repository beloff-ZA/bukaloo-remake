import { Link } from "@tanstack/react-router";
import { BukaLogo } from "@/components/BukaLogo";
import { PhaseSelector } from "@/components/PhaseSelector";
import { ShoppingBag } from "lucide-react";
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
          <Link
            to="/souk"
            className="flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-2 text-xs font-medium text-primary transition hover:bg-primary/15"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Bu-ka Souk</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
