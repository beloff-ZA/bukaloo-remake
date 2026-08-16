import { Link } from "@tanstack/react-router";
import { PlayCircle, Accessibility, Gift, Info } from "lucide-react";
import { retailerOffers } from "@/lib/ramadan-data";

export function PreRamadan() {
  return (
    <div className="mx-auto w-full max-w-4xl space-y-8">
      <section className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <div className="mb-4 flex items-center gap-3">
          <Info className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-semibold text-foreground">Information & Videos</h2>
        </div>
        <p className="mb-6 text-sm leading-relaxed text-foreground/80">
          Discover the story behind Bu-ka, how our Ramadan calendar works, and what to expect when the season begins.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-border bg-background p-4">
            <div className="mb-3 flex aspect-video items-center justify-center rounded-lg bg-accent/20">
              <PlayCircle className="h-10 w-10 text-primary/70" />
            </div>
            <p className="text-sm font-medium text-foreground">Meet Bu-ka</p>
            <p className="text-xs text-muted-foreground">Placeholder preview video</p>
          </div>
          <div className="rounded-xl border border-border bg-background p-4">
            <div className="mb-3 flex aspect-video items-center justify-center rounded-lg bg-accent/20">
              <PlayCircle className="h-10 w-10 text-primary/70" />
            </div>
            <p className="text-sm font-medium text-foreground">How the QR journey works</p>
            <p className="text-xs text-muted-foreground">Placeholder preview video</p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <div className="mb-4 flex items-center gap-3">
          <Accessibility className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-semibold text-foreground">Inclusivity Features</h2>
        </div>
        <p className="text-sm leading-relaxed text-foreground/80">
          Every Bu-ka experience is designed to be welcoming. This section will include Braille overlay descriptions, audio narration, and high-contrast options for the calendar packaging and the digital experience.
        </p>
      </section>

      <section className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <div className="mb-4 flex items-center gap-3">
          <Gift className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-semibold text-foreground">Pre-Ramadan Offers</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {retailerOffers.map((offer) => (
            <div key={offer.id} className="rounded-xl border border-border bg-background p-4">
              <p className="text-sm font-semibold text-foreground">{offer.retailer}</p>
              <p className="mt-1 text-xs font-medium text-primary">{offer.offer}</p>
              <p className="mt-2 text-xs text-muted-foreground">{offer.description}</p>
            </div>
          ))}
        </div>
        <div className="mt-6 text-center">
          <Link
            to="/ramadan"
            search={{ phase: "during" }}
            className="inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-primary-foreground transition hover:opacity-90"
          >
            Preview the Ramadan journey
          </Link>
        </div>
      </section>
    </div>
  );
}
