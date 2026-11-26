import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import { BukaLogo } from "@/components/BukaLogo";
import { ContactForm } from "@/components/ContactForm";
import familyPhoto from "@/assets/buka-ramadan-calendar-family.png.asset.json";

const TITLE = "Bu-ka Confectionery | Ramadan Calendar";
const DESC =
  "Make room for a meaningful Ramadan with the Bu-ka Ramadan Calendar — 30 inspirational messages to pause, reflect, and connect.";

export const Route = createFileRoute("/")({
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
      { property: "og:url", content: "https://bu-ka.co.za/" },
    ],
    links: [{ rel: "canonical", href: "https://bu-ka.co.za/" }],
  }),
  component: Index,
});

const linkClass =
  "whitespace-nowrap text-primary underline-offset-4 transition hover:text-accent hover:underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60";

function Index() {
  const [showContact, setShowContact] = useState(false);
  const contactRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setShowContact(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (showContact) {
      contactRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [showContact]);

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
          <Link
            to="/ramadan/souk"
            className="max-w-[5.5rem] text-center text-sm font-semibold leading-tight sm:max-w-none text-foreground underline-offset-4 hover:text-primary hover:underline sm:text-lg"
          >
            How it works
          </Link>
          <Link
            to="/where-to-find-it"
            className="max-w-[5.5rem] text-center text-sm font-semibold leading-tight sm:max-w-none text-foreground underline-offset-4 hover:text-primary hover:underline sm:text-lg"
          >
            Where to find it
          </Link>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 pb-24 sm:px-8">
        <section className="grid items-center gap-8 pt-8 sm:pt-12 lg:grid-cols-2 lg:gap-12">
          <div className="min-w-0">
            <h1 className="font-display text-5xl font-medium leading-[1.05] text-headline-gold sm:text-6xl lg:text-7xl">
              Make room for a meaningful Ramadan
              <span className="sr-only"> with the Bu-ka Ramadan Calendar</span>
            </h1>
            <p className="mt-6 max-w-md text-base leading-relaxed text-foreground/75 sm:text-lg">
              A Ramadan Calendar to bring the beauty of the month into your home. 30 inspirational
              messages to pause, reflect, and connect
            </p>
          </div>
          <figure className="min-w-0 overflow-hidden rounded-2xl shadow-[0_30px_80px_-30px_rgba(60,30,80,0.35)]">
            <img
              src={familyPhoto.url}
              alt="A mother and two children smiling together while holding a Bu-ka Ramadan Calendar"
              width={1280}
              height={853}
              className="block h-auto w-full object-contain"
            />
          </figure>
        </section>

        <ul className="mt-10 grid gap-2 bg-primary px-6 py-4 text-center text-sm text-background sm:grid-cols-3 sm:px-8 sm:text-base sm:[&>li:first-child]:text-left sm:[&>li:last-child]:text-right">
          <li>Rooted in Ramadan</li>
          <li>Created to bring us together</li>
          <li>Halal certified</li>
        </ul>

        <div className="mt-6 space-y-2 text-base leading-relaxed text-foreground/75 sm:text-lg">
          <p>
            At Bu-ka Confectionery, we bring moments of anticipation and joy to life. We design
            innovative, interactive, and memorable experiences with our signature Ramadan Calendar.
          </p>
          <p>
            Proudly South African, our products are available through retail outlets and on-line –
            as per our WhatsApp Channel
          </p>
        </div>

        <div className="mt-12 flex flex-col items-center text-center">
          <div aria-hidden className="h-px w-16 bg-accent/60" />
          <a
            href="mailto:info@bu-ka.co.za"
            className="mt-8 break-all text-[11px] font-medium uppercase tracking-[0.3em] text-primary transition-opacity hover:opacity-70 sm:text-xs sm:tracking-[0.35em]"
          >
            info@bu-ka.co.za
          </a>
          <button
            type="button"
            onClick={() => setShowContact((v) => !v)}
            aria-expanded={showContact}
            aria-controls="contact-section"
            aria-label={showContact ? "Hide contact form" : "Show contact form"}
            className="group mt-8 inline-flex h-10 w-10 items-center justify-center rounded-full border border-accent/40 text-primary transition hover:border-primary hover:bg-primary/5"
          >
            <ChevronDown
              className={`h-5 w-5 transition-transform ${showContact ? "rotate-180" : "animate-bounce"}`}
            />
          </button>
          <div id="contact-section" ref={contactRef} hidden={!showContact} className="mt-12 w-full">
            <h2 className="mb-6 text-xs font-semibold uppercase tracking-[0.3em] text-foreground/70">
              Contact us
            </h2>
            <div className="flex justify-center">
              <ContactForm />
            </div>
          </div>
        </div>
      </main>

      <footer className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 px-4 pb-6 text-center text-[11px] tracking-wide text-foreground/60">
        <Link to="/admin/login" className={linkClass}>
          Sign in
        </Link>
      </footer>
    </div>
  );
}
