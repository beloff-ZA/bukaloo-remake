import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { BukaLogo } from "@/components/BukaLogo";

export const Route = createFileRoute("/admin/reset-password")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Set a new password — Bu-ka" },
      { name: "description", content: "Choose a new password for your Bu-ka administrator account." },
      { property: "og:title", content: "Set a new password — Bu-ka" },
      { property: "og:description", content: "Choose a new password for your Bu-ka administrator account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPassword,
});

function ResetPassword() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const isRecovery = window.location.hash.includes("type=recovery");
    supabase.auth.getSession().then(({ data }) => {
      setReady(isRecovery || Boolean(data.session));
    });
  }, []);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setDone(true);
    setTimeout(() => void navigate({ to: "/admin" }), 1200);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <section className="w-full max-w-md rounded-3xl bg-card px-6 py-10 shadow-[0_30px_80px_-30px_rgba(60,30,80,0.25)] sm:px-10">
        <div className="flex flex-col items-center text-center">
          <BukaLogo className="w-full max-w-[180px]" />
          <h1 className="mt-8 text-lg font-semibold tracking-tight text-foreground">
            Set a new password
          </h1>
        </div>

        {!ready ? (
          <p className="mt-8 text-center text-sm text-muted-foreground">
            Open this page from the password reset link in your email.
          </p>
        ) : done ? (
          <p className="mt-8 text-center text-sm text-foreground/80">
            Password updated. Taking you to the dashboard…
          </p>
        ) : (
          <form className="mt-8 space-y-4" onSubmit={onSubmit}>
            <div className="space-y-1.5 text-left">
              <label
                htmlFor="new-password"
                className="text-[11px] font-medium uppercase tracking-[0.2em] text-foreground/70"
              >
                New password
              </label>
              <input
                id="new-password"
                type="password"
                required
                minLength={10}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-accent/40 bg-background px-3 py-2 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/30"
              />
            </div>
            {error && (
              <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
            >
              {busy ? "Saving…" : "Update password"}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}