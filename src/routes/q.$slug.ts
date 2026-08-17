import { createFileRoute } from "@tanstack/react-router";

/**
 * Database-driven QR entry point. Any active qr_campaigns slug works, so new
 * campaigns can be created from admin without adding a route file.
 */
export const Route = createFileRoute("/q/$slug")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const url = new URL(request.url);
        const slug = String(params.slug ?? "").slice(0, 64);

        // The current day always comes from the configured campaign start date,
        // never from a hard-coded day in the QR link.
        const { getPublicSchedule } = await import("@/lib/content.server");
        const { currentUnlockedDay } = await import("@/lib/schedule");
        const schedule = await getPublicSchedule();
        const currentDay = currentUnlockedDay(schedule);

        const fallback = () => {
          const t = new URL("/ramadan", url.origin);
          if (currentDay >= 1) t.searchParams.set("day", String(currentDay));
          return Response.redirect(t.toString(), 302);
        };

        if (!/^[a-z0-9][a-z0-9-]{1,62}$/.test(slug)) return fallback();

        const { resolveQrSlug } = await import("@/lib/content.server");
        const qr = await resolveQrSlug(slug);

        // Unknown or inactive slug: no analytics written, safe redirect home.
        if (!qr) return fallback();

        const { recordEvent } = await import("@/lib/analytics.server");
        const ua = request.headers.get("user-agent") ?? "";
        await recordEvent({
          eventType: "qr_open",
          qrSlug: slug,
          dayNumber: currentDay >= 1 ? currentDay : null,
          pagePath: `/q/${slug}`,
          deviceCategory: /Mobi|Android|iPhone/i.test(ua) ? "mobile" : "desktop",
        });

        const destination = qr.destination_path?.startsWith("/")
          ? qr.destination_path
          : "/ramadan";
        const target = new URL(destination, url.origin);

        // The permanent QR always opens the current day, never a hard-coded
        // day stored on the campaign.
        if (target.pathname === "/ramadan") {
          if (currentDay >= 1) target.searchParams.set("day", String(currentDay));
          else target.searchParams.delete("day");
          target.searchParams.set("source", "qr");
        }

        target.searchParams.set("qr", slug);
        return Response.redirect(target.toString(), 302);
      },
    },
  },
});