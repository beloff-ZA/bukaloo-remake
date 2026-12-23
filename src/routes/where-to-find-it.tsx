import { useState, type MouseEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ExternalLink, Fuel, Phone, X } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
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
  phone: string;
  tel: string;
  logoBacking?: "dark";
};

export const RETAILERS: Retailer[] = [
  {
    name: "Atlas Trading Company",
    logo: atlasLogo.url,
    address: "104 Wale Street, Cape Town",
    phone: "+27 21 423 4361",
    tel: "tel:+27214234361",
    cta: "Visit website",
    url: "https://www.atlastradingonline.com",
  },
  {
    name: "Big Boy Crockery",
    logo: bigBoyLogo.url,
    address: "355 Imam Haron Rd., Lansdowne, Cape Town",
    phone: "+27 21 696 8445",
    tel: "tel:+27216968445",
    logoBacking: "dark",
    cta: "Visit website",
    url: "https://www.bigboycrockery.co.za",
  },
  {
    name: "Social Select Café",
    logo: socialSelectLogo.url,
    address: "30A Plantation Rd., Wetton, Cape Town",
    phone: "+27 67 827 8768",
    tel: "tel:+27678278768",
    cta: "Visit Instagram",
    url: "https://www.instagram.com/social_select_cpt?utm_source=ig_web_button_share_sheet&hvrq=ZDNlZDc0MzIxNw==",
  },
];

export const STOCK_NOTICE = "Stock Levels vary by store. It may help to call ahead before you visit.";

export type ServiceStation = { brand: string; name: string; address: string; phone: string; tel: string };

export const SERVICE_STATIONS: ServiceStation[] = [
  { brand: "SHELL", name: "Campground Motors", address: "55 Campground Rd., Rondebosch", phone: "+27 21 685 4030", tel: "tel:+27216854030" },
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
            <Button asChild size="lg" variant="outline" className="w-full border-2 border-primary px-3 sm:px-8">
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

        <InStoreSection />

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

const card =
  "flex flex-col items-center overflow-hidden rounded-t-[50%_3.5rem] rounded-b-xl border border-[#B8955A] bg-[#FFFDF7] px-3 pb-3 pt-6 text-center sm:px-4 sm:pb-4 sm:pt-8";
const cardHeading = "font-display text-lg font-medium leading-tight text-[#273226] sm:text-xl";
const pill =
  "mt-auto inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full bg-[#572E50] px-2 text-sm font-medium text-[#FDE7F6] transition-opacity hover:opacity-90 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[#572E50]/60 focus-visible:ring-offset-2";
const telLink = "whitespace-nowrap font-bold text-[#273226] underline underline-offset-2";

function InStoreSection() {
  const [open, setOpen] = useState(false);
  return (
    <section
      id="in-store"
      aria-labelledby="in-store-heading"
      className="mt-12 scroll-mt-6 rounded-3xl bg-[#F8F5EC] px-3 py-8 text-center sm:mt-16 sm:px-6"
    >
      <h2 id="in-store-heading" className="font-display text-3xl font-medium text-headline-gold sm:text-4xl">
        Find a store near you
      </h2>
      <ul className="mx-auto mt-6 grid grid-cols-1 gap-3 min-[340px]:grid-cols-2 sm:gap-5 lg:grid-cols-4">
        {RETAILERS.map((r) => (
          <li key={r.name} className={card}>
            <p className={cardHeading}>{r.name}</p>
            <div className="mt-3 flex h-20 w-full items-center justify-center sm:h-24">
              <img
                src={r.logo}
                alt={`${r.name} logo`}
                loading="lazy"
                className={`max-h-full max-w-full object-contain ${r.logoBacking === "dark" ? "rounded-md bg-[#273226] p-1.5" : ""}`}
              />
            </div>
            <p className="mt-3 break-words text-sm leading-snug text-[#5B4A3A]">{r.address}</p>
            <a
              href={r.tel}
              aria-label={`Call ${r.name} on ${r.phone}`}
              title={`Call ${r.name} on ${r.phone}`}
              className="mb-3 mt-1 inline-flex min-h-11 max-w-full items-center justify-center gap-1 whitespace-nowrap text-xs font-semibold text-[#572E50] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[#572E50]/60 min-[400px]:text-sm"
            >
              <Phone aria-hidden className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" strokeWidth={2} />
              <span className="underline underline-offset-2">{r.phone}</span>
            </a>
            <a href={r.url} target="_blank" rel="noopener noreferrer" aria-label={`${r.cta}: ${r.name} (opens in a new tab)`} className={pill}>
              {r.cta}
              <ExternalLink aria-hidden className="h-3.5 w-3.5 shrink-0" />
            </a>
          </li>
        ))}
        <li className={card}>
          <p className={cardHeading}>Service Stations</p>
          <div className="my-3 flex min-h-20 w-full flex-1 items-center justify-center sm:min-h-24">
            <Fuel aria-hidden className="h-14 w-14 text-[#572E50] sm:h-16 sm:w-16" strokeWidth={1.5} />
          </div>
          <button type="button" onClick={() => setOpen(true)} className={pill} aria-haspopup="dialog">
            See List
          </button>
        </li>
      </ul>
      <p className="mx-auto mt-6 max-w-md text-sm leading-relaxed text-[#5B4A3A]">{STOCK_NOTICE}</p>
      <ServiceStationsModal open={open} onOpenChange={setOpen} />
    </section>
  );
}

function StationList() {
  return (
    <ul className="mt-4 flex flex-col gap-3">
      {SERVICE_STATIONS.map((s) => (
        <li key={s.name} className="rounded-xl border border-[#B8955A] bg-[#FFFDF7] p-4 text-left">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#B8955A]">{s.brand}</p>
          <p className="mt-1 font-display text-xl font-medium text-[#273226]">{s.name}</p>
          <p className="mt-1 text-sm text-[#5B4A3A]">{s.address}</p>
          <p className="mt-1 text-sm text-[#5B4A3A]">
            Phone:{" "}
            <a href={s.tel} className={telLink}>
              {s.phone}
            </a>
          </p>
        </li>
      ))}
    </ul>
  );
}

function ModalHeader({ Title, Close }: { Title: typeof DialogTitle | typeof DrawerTitle; Close: typeof DialogClose | typeof DrawerClose }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <Title className="flex items-center gap-2 font-display text-2xl font-medium text-[#273226]">
        <Fuel aria-hidden className="h-6 w-6 text-[#572E50]" />
        Service Stations
      </Title>
      <Close
        aria-label="Close"
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#B8955A] text-[#572E50] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[#572E50]/60"
      >
        <X className="h-5 w-5" />
      </Close>
    </div>
  );
}

function ServiceStationsModal({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const isMobile = useIsMobile();
  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange} shouldScaleBackground={false}>
        <DrawerContent className="max-h-[85vh] border-[#B8955A] bg-[#F8F5EC]">
          <div className="overflow-y-auto px-4 pb-6 pt-3">
            <ModalHeader Title={DrawerTitle} Close={DrawerClose} />
            <DrawerDescription className="sr-only">Service stations that stock the Bu-ka Ramadan Calendar</DrawerDescription>
            <StationList />
          </div>
        </DrawerContent>
      </Drawer>
    );
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[80vh] max-w-md overflow-y-auto rounded-2xl border-[#B8955A] bg-[#F8F5EC] [&>button:last-child]:hidden">
        <ModalHeader Title={DialogTitle} Close={DialogClose} />
        <DialogDescription className="sr-only">Service stations that stock the Bu-ka Ramadan Calendar</DialogDescription>
        <StationList />
      </DialogContent>
    </Dialog>
  );
}
