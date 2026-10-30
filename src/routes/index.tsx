import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import { BukaLogo } from "@/components/BukaLogo";
import { ContactForm } from "@/components/ContactForm";
import familyPhoto from "@/assets/buka-ramadan-calendar-family.png.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Bu-ka Confectionery | South African Seasonal Treats" },
      {
        name: "description",
        content:
          "Bu-ka creates innovative seasonal confectionery with trusted South African suppliers.",
      },
      { property: "og:title", content: "Bu-ka Confectionery | South African Seasonal Treats" },
      {
        property: "og:description",
        content:
          "Bu-ka creates innovative seasonal confectionery with trusted South African suppliers.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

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
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4">
      {/* Background gradient blobs */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 -left-40 h-[600px] w-[600px] rounded-full opacity-70 blur-3xl"
        style={{
          background: "radial-gradient(circle, oklch(0.88 0.08 60 / 0.7), transparent 70%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-40 -right-40 h-[600px] w-[600px] rounded-full opacity-60 blur-3xl"
        style={{
          background: "radial-gradient(circle, oklch(0.55 0.15 310 / 0.5), transparent 70%)",
        }}
      />

      <div className="relative z-10 my-8 flex w-full max-w-6xl flex-col items-center gap-6 pb-12 sm:my-12 lg:flex-row lg:items-center lg:gap-10">
        <section className="relative z-10 w-full max-w-3xl rounded-3xl lg:max-w-none lg:flex-[1.15] bg-card px-6 py-12 shadow-[0_30px_80px_-30px_rgba(60,30,80,0.25)] sm:my-12 sm:px-12 sm:py-16 md:px-16 md:py-20">
          <div className="flex flex-col items-center text-center">
            <h1 className="sr-only">Bu-ka Confectionery</h1>
            <BukaLogo className="w-full max-w-[260px] sm:max-w-xs md:max-w-sm" />

            <p className="mt-10 max-w-xl text-justify hyphens-auto text-sm leading-relaxed text-foreground/80 sm:mt-12 sm:text-base sm:leading-loose">
              Bu-ka Confectionery is a South African confectionery provider specialising in the
              creation of innovative seasonal confectionery products. We source from trusted local
              suppliers, while also developing unique confectionery concepts under the Bu-ka brand.
              Our products are designed to combine quality treats with meaningful experiences, and
              are supplied through selected retail and distribution channels across South Africa.
            </p>

            <div aria-hidden className="mt-10 h-px w-16 bg-accent/60 sm:mt-12" />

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
              className="group mt-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-accent/40 text-primary transition hover:border-primary hover:bg-primary/5"
            >
              <ChevronDown
                className={`h-5 w-5 transition-transform ${showContact ? "rotate-180" : "animate-bounce"}`}
              />
            </button>

            <div
              id="contact-section"
              ref={contactRef}
              hidden={!showContact}
              className="mt-12 w-full"
            >
              <h2 className="mb-6 text-xs font-semibold uppercase tracking-[0.3em] text-foreground/70">
                Contact us
              </h2>
              <div className="flex justify-center">
                <ContactForm />
              </div>
            </div>
          </div>
        </section>
        <figure className="w-full max-w-3xl overflow-hidden rounded-3xl bg-card shadow-[0_30px_80px_-30px_rgba(60,30,80,0.25)] lg:max-w-xl lg:flex-1">
          <img
            src={familyPhoto.url}
            alt="A mother and two children smiling together while holding a Bu-ka Ramadan Calendar"
            width={1280}
            height={853}
            className="block h-auto w-full object-contain"
          />
        </figure>
      </div>

      <footer className="absolute bottom-4 left-0 right-0 z-10 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 px-4 text-center text-[11px] tracking-wide text-foreground/60">
        <span className="whitespace-nowrap">Developed by</span>
        <a
          href="https://compucorner.co.za"
          target="_blank"
          rel="noopener noreferrer"
          className="whitespace-nowrap text-primary underline-offset-4 transition hover:text-accent hover:underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
        >
          compucorner.co.za
        </a>
        <span aria-hidden>·</span>
        <Link
          to="/ramadan"
          search={{ day: 1, qr: undefined }}
          className="whitespace-nowrap text-primary underline-offset-4 transition hover:text-accent hover:underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
        >
          QR
        </Link>
        <span aria-hidden>·</span>
        <Link
          to="/admin/login"
          className="whitespace-nowrap text-primary underline-offset-4 transition hover:text-accent hover:underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
        >
          Sign in
        </Link>
      </footer>
    </main>
  );
}
