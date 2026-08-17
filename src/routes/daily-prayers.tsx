import { createFileRoute, redirect } from "@tanstack/react-router";

/**
 * The public experience is the Ramadan Journey. The year-round daily page is
 * dormant: this path safely redirects to Day 1, preserving QR attribution.
 */
export const Route = createFileRoute("/daily-prayers")({
  validateSearch: (search: Record<string, unknown>) => ({
    qr: typeof search["qr"] === "string" ? search["qr"].slice(0, 64) : undefined,
  }),
  beforeLoad: ({ search }) => {
    throw redirect({
      to: "/ramadan",
      search: { day: 1, qr: search.qr },
      replace: true,
    });
  },
});
