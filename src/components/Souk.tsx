import { Link } from "@tanstack/react-router";
import { BukaLogo } from "@/components/BukaLogo";
import { ShoppingBag, ArrowLeft, Store } from "lucide-react";
import { products } from "@/lib/ramadan-data";

export function Souk() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-card/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-3 transition-opacity hover:opacity-80">
            <BukaLogo className="h-10 w-auto" />
          </Link>
          <Link
            to="/ramadan"
            search={{ phase: "during" }}
            className="inline-flex items-center gap-2 text-xs font-medium text-foreground/80 transition hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to journey
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
        <div className="mb-8 text-center">
          <div className="mb-3 inline-flex items-center justify-center rounded-full bg-primary/10 p-3">
            <ShoppingBag className="h-6 w-6 text-primary" />
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">Bu-ka Souk</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Explore our confectionery and place your order. Retail chains can enquire about bulk thresholds.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <div key={product.id} className="flex flex-col rounded-2xl border border-border bg-card p-4 shadow-sm">
              <div className="mb-3 flex aspect-square items-center justify-center rounded-xl bg-accent/10">
                <Store className="h-10 w-10 text-primary/40" />
              </div>
              <p className="text-sm font-semibold text-foreground">{product.name}</p>
              <p className="mt-1 flex-1 text-xs text-muted-foreground">{product.description}</p>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-sm font-medium text-primary">{product.price}</span>
                {product.tag && (
                  <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-medium text-accent-foreground">
                    {product.tag}
                  </span>
                )}
              </div>
              <button
                type="button"
                className="mt-4 w-full rounded-lg bg-primary py-2 text-xs font-semibold uppercase tracking-wider text-primary-foreground transition hover:opacity-90"
              >
                Enquire
              </button>
            </div>
          ))}
        </div>

        <section className="mt-12 rounded-2xl border border-border bg-card p-6 text-center shadow-sm sm:p-8">
          <p className="text-sm font-semibold text-foreground">Retail chain enquiries</p>
          <p className="mt-2 text-sm text-foreground/80">
            For orders in excess of 100 units, please contact us directly to discuss wholesale pricing and distribution.
          </p>
          <a
            href="mailto:info@bu-ka.co.za?subject=Bu-ka%20Souk%20bulk%20order%20enquiry"
            className="mt-4 inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-primary-foreground transition hover:opacity-90"
          >
            Email info@bu-ka.co.za
          </a>
        </section>
      </main>
    </div>
  );
}
