import { Link } from "@tanstack/react-router";
import { Sparkles, Heart } from "lucide-react";
import { products } from "@/lib/ramadan-data";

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

      <section>
        <div className="mb-4 flex items-center gap-3">
          <Heart className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-semibold text-foreground">Continue the Celebration</h2>
        </div>
        <p className="mb-6 text-sm text-foreground/80">
          Explore our products, stories, and offers — and keep sharing the sweetness.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          {products.slice(0, 2).map((product) => (
            <div key={product.id} className="rounded-xl border border-border bg-card p-4">
              <p className="text-sm font-semibold text-foreground">{product.name}</p>
              <p className="mt-1 text-xs text-muted-foreground">{product.description}</p>
              <p className="mt-2 text-sm font-medium text-primary">{product.price}</p>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}
