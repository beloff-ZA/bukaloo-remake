import type { MouseEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ExternalLink } from "lucide-react";
import { BukaLogo } from "@/components/BukaLogo";
import { Button } from "@/components/ui/button";
import crystalLogo from "@/assets/crystal-bowtique-logo.webp.asset.json";
import atlasLogo from "@/assets/atlas-trading-company.png.asset.json";
import bigBoyLogo from "@/assets/big-boy-crockery.png.asset.json";
import socialSelectLogo from "@/assets/social-select-cafe.png.asset.json";

export const CRYSTAL_BOWTIQUE_URL = "https://crystalbowtique.co.za/products/bu-ka-children-s-ramadan-calendar?utm_source=bu-ka.co.za&utm_medium=product-links&utm_content=web";
export const CRYSTAL_BOWTIQUE_LABEL = "Shop the Bu-ka Ramadan Calendar at Crystal Bowtique";

export type Retailer = {
  name: string;
  logo: string;
  address: string;
  cta: "Visit website" | "Visit Instagram";
  url: string;
};

export const RETAILERS: Retailer[] = [
  {
    name: "Atlas Trading Company",
    logo: atlasLogo.url,
    address: "104 Wale Street, Cape Town",
    cta: "Visit website",
    url: "https://www.atlastradingonline.com",
  },
  {
    name: "Big Boy Crockery",
    logo: bigBoyLogo.url,
    address: "355 Imam Haron Rd., Lansdowne, Cape Town",
    cta: "Visit website",
    url: "https://www.bigboycrockery.co.za",
  },
  {
    name: "Social Select Café",
    logo: socialSelectLogo.url,
    address: "3B Plantation Rd, Wetton, Cape Town",
    cta: "Visit Instagram",
    url: "https://www.instagram.com/social_select_cpt?utm_source=ig_web_button_share_sheet&hvrq=ZDNlZDc0MzIxNw==",
  },
];

function scrollToStores(e: MouseEvent<HTMLAnchorElement>) {
  const target = document.getElementById("in-store");
  if (!target) return;
  e.preventDefault();
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  history.replaceState(null, "", "#in-store");
}

const TITLE = "Where to Find It | Bu-ka Ramadan Calendar";
const DESC =
  "Find the Bu-ka Ramadan Calendar: order online from Crystal Bowtique, or pick one up from our retail partners in Cape Town.";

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
        <section className="pt-6 text-center sm:pt-12">
          <h1 className="font-display text-5xl font-medium leading-[1.05] text-headline-gold sm:text-6xl">
            The Bu-ka <em>Souk</em>
          </h1>
          <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-foreground/75 sm:mt-4 sm:text-lg">
            Our <em>Souk</em> is where you'll find our Children's Ramadan Calendar. Order online - for
            delivery or collection; or pick one up at selected stores.
          </p>
          <div className="mx-auto mt-5 grid w-full max-w-xl grid-cols-2 gap-3 sm:mt-6">
            <Button asChild size="lg" className="w-full px-3 sm:px-8">
              <a href={CRYSTAL_BOWTIQUE_URL} target="_blank" rel="noopener noreferrer">
                Shop online
              </a>
            </Button>
            <Button asChild size="lg" variant="outline" className="w-full px-3 sm:px-8">
              <a href="#in-store" onClick={scrollToStores}>
                Find a store
              </a>
            </Button>
          </div>
        </section>

        <div aria-hidden className="mx-auto my-5 h-px w-16 bg-accent/60 sm:my-10" />

        <section id="shop-from-home" className="scroll-mt-6 text-center">
          <p className="text-base text-foreground/75 sm:text-lg">
            Order from our friends at Crystal Bowtique ...{" "}
          </p>
          <a
            href={CRYSTAL_BOWTIQUE_URL}
            target="_blank"
            rel="noopener noreferrer"
            title={CRYSTAL_BOWTIQUE_LABEL}
            className="group relative mx-auto mt-4 block max-w-xl cursor-pointer rounded-2xl border-2 border-accent bg-primary p-4 shadow-[0_30px_80px_-30px_rgba(60,30,80,0.25)] transition duration-200 hover:-translate-y-0.5 hover:border-primary hover:bg-card active:border-primary active:bg-card active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 sm:p-8"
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

        <section id="in-store" aria-labelledby="in-store-heading" className="mt-12 scroll-mt-6 text-center sm:mt-16">
          <h2 id="in-store-heading" className="font-display text-3xl font-medium text-headline-gold sm:text-4xl">
            Find a store near you
          </h2>
          <ul className="mx-auto mt-6 grid max-w-3xl grid-cols-1 gap-4 min-[360px]:grid-cols-4 sm:grid-cols-6 sm:gap-5">
            {RETAILERS.map((r, i) => (
              <li
                key={r.name}
                className={`flex flex-col overflow-hidden rounded-t-full rounded-b-2xl border border-accent bg-card min-[360px]:col-span-2 ${i === 2 ? "min-[360px]:col-start-2 sm:col-start-auto" : ""}`}
              >
                <div className="flex h-36 items-end justify-center bg-primary px-5 pb-4 pt-10 sm:h-40">
                  <img src={r.logo} alt={`${r.name} logo`} loading="lazy" className="h-full w-full object-contain" />
                </div>
                <div className="flex flex-1 flex-col items-center gap-3 p-3 sm:p-4">
                  <p className="font-semibold leading-tight text-foreground">{r.name}</p>
                  <p className="break-words text-sm leading-snug text-foreground/75">{r.address}</p>
                  <a
                    href={r.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${r.cta}: ${r.name} (opens in a new tab)`}
                    className="mt-auto inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-md border border-primary px-2 text-sm font-medium text-primary transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60"
                  >
                    {r.cta}
                    <ExternalLink aria-hidden className="h-3.5 w-3.5 shrink-0" />
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <div className="mt-10 flex flex-col sm:mt-16 items-center gap-4 text-center text-sm text-foreground/75">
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
