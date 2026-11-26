import { createFileRoute, Link } from "@tanstack/react-router";
import { ExternalLink } from "lucide-react";
import { BukaLogo } from "@/components/BukaLogo";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import crystalLogo from "@/assets/crystal-bowtique-logo.webp.asset.json";

/** Client-supplied placeholder destination — replace here when the final link is confirmed. */
export const CRYSTAL_BOWTIQUE_URL = "https://crystalbowtique.co.za/collections/ramadaan";
export const CRYSTAL_BOWTIQUE_LABEL = "Shop the Bu-ka Ramadan Calendar at Crystal Bowtique";
export const VISIT_STORE_MESSAGE = "No retail stores confirmed yet — order online";

const TITLE = "Where to Find It | Bu-ka Ramadan Calendar";
const DESC =
  "Find the Bu-ka Ramadan Calendar: order online from our partner Crystal Bowtique. Retail stores will be listed once confirmed.";

export const Route = createFileRoute("/where-to-find-it")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESC },
      { property: "og:url", content: "https://bu-ka.co.za/where-to-find-it" },
    ],
    links: [{ rel: "canonical", href: "https://bu-ka.co.za/where-to-find-it" }],
  }),
  component: WhereToFindItPage,
});

const navLink =
  "max-w-[5.5rem] text-center text-sm font-semibold leading-tight sm:max-w-none text-foreground underline-offset-4 hover:text-primary hover:underline sm:text-lg";

function scrollToShop() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document
    .getElementById("shop-from-home")
    ?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}

function WhereToFindItPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background text-foreground">
      <p className="bg-primary px-4 py-2 text-center text-xs tracking-[0.12em] text-background sm:text-sm">
        A MONTH OF INTENTION. A MOMENT EACH DAY.
      </p>

      <header className="mx-auto grid w-full max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 pt-4 sm:px-8 lg:grid-cols-[1fr_auto_1fr]">
        <Link to="/" aria-label="Bu-ka Confectionery home" className="w-36 shrink-0 sm:w-48">
          <BukaLogo className="w-full" />
        </Link>
        <nav aria-label="Main" className="flex items-center gap-3 sm:gap-6">
          <Link to="/ramadan/souk" className={navLink}>
            How it works
          </Link>
          <Link to="/where-to-find-it" className={navLink} aria-current="page">
            Where to find it
          </Link>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-3xl px-4 pb-24 sm:px-8">
        <section className="pt-10 text-center sm:pt-16">
          <p className="text-xs font-medium uppercase tracking-[0.3em] text-primary">
            Where to find it
          </p>
          <h1 className="mt-4 font-display text-5xl font-medium leading-[1.05] text-headline-gold sm:text-6xl">
            The Bu-ka Souk
          </h1>
          <p className="mx-auto mt-6 max-w-md text-base leading-relaxed text-foreground/75 sm:text-lg">
            Order the Bu-ka Ramadan Calendar online from our partner, Crystal Bowtique. Retail stores
            will be listed here once confirmed.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button size="lg" onClick={scrollToShop}>
              Shop online
            </Button>
            <Popover>
              <PopoverTrigger asChild>
                <Button size="lg" variant="outline">
                  Visit a store
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto px-4 py-2 text-sm font-medium" side="bottom">
                {VISIT_STORE_MESSAGE}
              </PopoverContent>
            </Popover>
          </div>
        </section>

        <div aria-hidden className="mx-auto mt-16 h-px w-16 bg-accent/60" />

        <section id="shop-from-home" className="scroll-mt-6 pt-16 text-center">
          <p className="text-xs font-medium uppercase tracking-[0.3em] text-primary">Online</p>
          <h2 className="mt-4 font-display text-4xl font-medium text-headline-gold sm:text-5xl">
            Shop from home
          </h2>
          <p className="mt-4 text-base text-foreground/75 sm:text-lg">
            Our online partner. Order the calendar from their web store.
          </p>
          <a
            href={CRYSTAL_BOWTIQUE_URL}
            target="_blank"
            rel="noopener noreferrer"
            title={CRYSTAL_BOWTIQUE_LABEL}
            className="group relative mx-auto mt-8 block max-w-xl cursor-pointer rounded-2xl border-2 border-accent bg-primary p-6 shadow-[0_30px_80px_-30px_rgba(60,30,80,0.25)] transition duration-200 hover:-translate-y-0.5 hover:border-primary hover:bg-card active:border-primary active:bg-card active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 sm:p-8"
          >
            <img
              src={crystalLogo.url}
              alt={CRYSTAL_BOWTIQUE_LABEL}
              width={1920}
              height={641}
              className="block h-auto w-full invert transition duration-200 group-hover:invert-0 group-active:invert-0 motion-reduce:transition-none"
            />
            <span
              aria-hidden
              className="absolute right-3 top-3 inline-flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-primary transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </span>
          </a>
        </section>

        <div className="mt-16 flex flex-col items-center gap-4 text-center text-sm text-foreground/75">
          <p>
            Questions?{" "}
            <a href="mailto:info@bu-ka.co.za" className="text-primary underline-offset-4 hover:underline">
              info@bu-ka.co.za
            </a>
          </p>
          <Link to="/" className="text-primary underline-offset-4 hover:underline">
            Back to home
          </Link>
        </div>
      </main>
    </div>
  );
}
