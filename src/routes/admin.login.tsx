import { createFileRoute } from "@tanstack/react-router";
import { BukaLogo } from "@/components/BukaLogo";

export const Route = createFileRoute("/admin/login")({
  head: () => ({
    meta: [
      { title: "Administrator sign in — Bu-ka" },
      {
        name: "description",
        content:
          "Sign in to the Bu-ka content and analytics platform. Administrator access only.",
      },
      { property: "og:title", content: "Administrator sign in — Bu-ka" },
      {
        property: "og:description",
        content: "Access the Bu-ka content and analytics platform.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminLogin,
});

function AdminLogin() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <section className="w-full max-w-md rounded-3xl bg-card px-6 py-10 shadow-[0_30px_80px_-30px_rgba(60,30,80,0.25)] sm:px-10">
        <div className="flex flex-col items-center text-center">
          <BukaLogo className="w-full max-w-[180px]" />
          <h1 className="mt-8 text-lg font-semibold tracking-tight text-foreground">
            Administrator sign in
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Access the Bu-ka content and analytics platform.
          </p>
        </div>

        <form
          className="mt-8 space-y-4"
          aria-describedby="admin-status"
          onSubmit={(e) => e.preventDefault()}
        >
          <fieldset disabled className="space-y-4 opacity-60">
            <div className="space-y-1.5 text-left">
              <label
                htmlFor="admin-email"
                className="text-[11px] font-medium uppercase tracking-[0.2em] text-foreground/70"
              >
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="off"
                className="w-full rounded-lg border border-accent/40 bg-background px-3 py-2 text-sm text-foreground outline-none"
              />
            </div>
            <div className="space-y-1.5 text-left">
              <label
                htmlFor="admin-password"
                className="text-[11px] font-medium uppercase tracking-[0.2em] text-foreground/70"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="off"
                className="w-full rounded-lg border border-accent/40 bg-background px-3 py-2 text-sm text-foreground outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground"
            >
              Sign in
            </button>
          </fieldset>
        </form>

        <p
          id="admin-status"
          className="mt-6 text-center text-xs tracking-wide text-foreground/70"
        >
          Administrator access is being prepared.
        </p>
      </section>
    </main>
  );
}