import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/q/buka-daily")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const slug = "buka-daily";
        const { resolveQrSlug } = await import("@/lib/content.server");
        const qr = await resolveQrSlug(slug);

        if (qr) {
          const { recordEvent } = await import("@/lib/analytics.server");
          const ua = request.headers.get("user-agent") ?? "";
          await recordEvent({
            eventType: "qr_open",
            qrSlug: slug,
            pagePath: "/q/buka-daily",
            deviceCategory: /Mobi|Android|iPhone/i.test(ua) ? "mobile" : "desktop",
          });
        }

        const url = new URL(request.url);
        return Response.redirect(new URL(`/today?qr=${slug}`, url.origin).toString(), 302);
      },
    },
  },
});