import { createFileRoute } from "@tanstack/react-router";
import { BukaLogo } from "@/components/BukaLogo";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4">
      {/* Background gradient blobs */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 -left-40 h-[600px] w-[600px] rounded-full opacity-70 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, oklch(0.88 0.08 60 / 0.7), transparent 70%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-40 -right-40 h-[600px] w-[600px] rounded-full opacity-60 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, oklch(0.55 0.15 310 / 0.5), transparent 70%)",
        }}
      />

      <section className="relative z-10 w-full max-w-3xl rounded-3xl bg-card px-8 py-20 shadow-[0_30px_80px_-30px_rgba(60,30,80,0.25)] sm:px-16 sm:py-24">
        <div className="flex flex-col items-center">
          <h1 className="sr-only">Bu-ka</h1>
          <BukaLogo className="w-full max-w-sm" />
          <a
            href="mailto:info@bu-ka.co.za"
            className="mt-14 text-xs font-medium uppercase tracking-[0.35em] text-primary transition-opacity hover:opacity-70"
          >
            info@bu-ka.co.za
          </a>
        </div>
      </section>
    </main>
  );
}
