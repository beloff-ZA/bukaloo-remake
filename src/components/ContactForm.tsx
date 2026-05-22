import { useState } from "react";
import { z } from "zod";

const schema = z.object({
  name: z.string().trim().min(1, "Please enter your name").max(100),
  email: z.string().trim().email("Please enter a valid email").max(255),
  message: z.string().trim().min(1, "Please enter a message").max(1000),
});

export function ContactForm() {
  const [values, setValues] = useState({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const result = schema.safeParse(values);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0]?.toString();
        if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    const { name, email, message } = result.data;
    const subject = encodeURIComponent(`Website enquiry from ${name}`);
    const body = encodeURIComponent(`${message}\n\n— ${name}\n${email}`);
    window.location.href = `mailto:info@bu-ka.co.za?subject=${subject}&body=${body}`;
  }

  const inputBase =
    "w-full rounded-lg border border-accent/40 bg-background/60 px-4 py-3 text-sm text-foreground placeholder:text-foreground/40 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20";

  return (
    <form onSubmit={handleSubmit} noValidate className="w-full max-w-xl space-y-4 text-left">
      <div>
        <label htmlFor="cf-name" className="mb-1 block text-xs font-medium uppercase tracking-[0.2em] text-foreground/70">
          Name
        </label>
        <input
          id="cf-name"
          type="text"
          autoComplete="name"
          maxLength={100}
          value={values.name}
          onChange={(e) => setValues((v) => ({ ...v, name: e.target.value }))}
          className={inputBase}
          placeholder="Your name"
        />
        {errors.name && <p className="mt-1 text-xs text-destructive">{errors.name}</p>}
      </div>

      <div>
        <label htmlFor="cf-email" className="mb-1 block text-xs font-medium uppercase tracking-[0.2em] text-foreground/70">
          Email
        </label>
        <input
          id="cf-email"
          type="email"
          autoComplete="email"
          maxLength={255}
          value={values.email}
          onChange={(e) => setValues((v) => ({ ...v, email: e.target.value }))}
          className={inputBase}
          placeholder="you@example.com"
        />
        {errors.email && <p className="mt-1 text-xs text-destructive">{errors.email}</p>}
      </div>

      <div>
        <label htmlFor="cf-message" className="mb-1 block text-xs font-medium uppercase tracking-[0.2em] text-foreground/70">
          Message
        </label>
        <textarea
          id="cf-message"
          rows={5}
          maxLength={1000}
          value={values.message}
          onChange={(e) => setValues((v) => ({ ...v, message: e.target.value }))}
          className={`${inputBase} resize-y`}
          placeholder="How can we help?"
        />
        {errors.message && <p className="mt-1 text-xs text-destructive">{errors.message}</p>}
      </div>

      <button
        type="submit"
        className="w-full rounded-lg bg-primary px-6 py-3 text-xs font-semibold uppercase tracking-[0.3em] text-primary-foreground transition hover:opacity-90"
      >
        Send message
      </button>
    </form>
  );
}