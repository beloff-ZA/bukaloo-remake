import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { activateAdmin } from "@/lib/admin.functions";
import { BukaLogo } from "@/components/BukaLogo";

const ALLOWLISTED_ADMIN_EMAIL = "trevor@bu-ka.co.za";

export const Route = createFileRoute("/admin/login")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Administrator sign in — Bu-ka" },
      {
        name: "description",
        content: "Sign in to the Bu-ka content and analytics platform. Administrator access only.",
      },
      { property: "og:title", content: "Administrator sign in — Bu-ka" },
      { property: "og:description", content: "Access the Bu-ka content and analytics platform." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminLogin,
});

type Mode = "signin" | "activate" | "forgot";

const fieldClass =
  "w-full rounded-lg border border-accent/40 bg-background px-3 py-2 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/30";
const labelClass =
  "text-[11px] font-medium uppercase tracking-[0.2em] text-foreground/70";

function AdminLogin() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const normalizedEmail = email.trim().toLowerCase();

  async function finishSignedIn() {
    const result = await activateAdmin();
    if (!result.ok) {
      await supabase.auth.signOut();
      setError("This account does not have Bu-ka administrator access.");
      return;
    }
    await navigate({ to: "/admin" });
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    setBusy(true);

    try {
      if (mode === "forgot") {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(normalizedEmail, {
          redirectTo: `${window.location.origin}/admin/reset-password`,
        });
        if (resetError) throw resetError;
        setNotice("If that address has an account, a password reset link is on its way.");
        return;
      }

      if (mode === "activate") {
        if (normalizedEmail !== ALLOWLISTED_ADMIN_EMAIL) {
          setError("Only the allowlisted Bu-ka administrator address can be activated here.");
          return;
        }
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: { emailRedirectTo: `${window.location.origin}/admin/login` },
        });
        if (signUpError) throw signUpError;
        if (!data.session) {
          setNotice(
            "Almost there — check your inbox and click the confirmation link, then return here and sign in.",
          );
          return;
        }
        await finishSignedIn();
        return;
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });
      if (signInError) throw signInError;
      await finishSignedIn();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <section className="w-full max-w-md rounded-3xl bg-card px-6 py-10 shadow-[0_30px_80px_-30px_rgba(60,30,80,0.25)] sm:px-10">
        <div className="flex flex-col items-center text-center">
          <BukaLogo className="w-full max-w-[180px]" />
          <h1 className="mt-8 text-lg font-semibold tracking-tight text-foreground">
            {mode === "activate"
              ? "Activate administrator access"
              : mode === "forgot"
                ? "Reset your password"
                : "Administrator sign in"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Access the Bu-ka content and analytics platform.
          </p>
        </div>

        <form className="mt-8 space-y-4" onSubmit={onSubmit}>
          <div className="space-y-1.5 text-left">
            <label htmlFor="admin-email" className={labelClass}>
              Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={fieldClass}
            />
          </div>

          {mode !== "forgot" && (
            <div className="space-y-1.5 text-left">
              <label htmlFor="admin-password" className={labelClass}>
                {mode === "activate" ? "Choose a password" : "Password"}
              </label>
              <input
                id="admin-password"
                type="password"
                required
                minLength={10}
                autoComplete={mode === "activate" ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={fieldClass}
              />
              {mode === "activate" && (
                <p className="text-[11px] text-muted-foreground">
                  Use at least 10 characters. Your password is created directly in the secure
                  authentication service and is never stored by this site.
                </p>
              )}
            </div>
          )}

          {error && (
            <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {error}
            </p>
          )}
          {notice && (
            <p role="status" className="rounded-lg bg-primary/5 px-3 py-2 text-xs text-foreground/80">
              {notice}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 disabled:opacity-60"
          >
            {busy
              ? "Please wait…"
              : mode === "activate"
                ? "Create password"
                : mode === "forgot"
                  ? "Send reset link"
                  : "Sign in"}
          </button>
        </form>

        <div className="mt-6 flex flex-wrap justify-center gap-x-3 gap-y-2 text-[11px] tracking-wide text-foreground/60">
          {mode !== "signin" && (
            <button type="button" className="text-primary hover:underline" onClick={() => setMode("signin")}>
              Back to sign in
            </button>
          )}
          {mode === "signin" && (
            <>
              <button type="button" className="text-primary hover:underline" onClick={() => setMode("forgot")}>
                Forgot password
              </button>
              <span aria-hidden>·</span>
              <button type="button" className="text-primary hover:underline" onClick={() => setMode("activate")}>
                First-time activation
              </button>
            </>
          )}
        </div>
      </section>
    </main>
  );
}