import { createFileRoute, redirect } from "@tanstack/react-router";

/** Legacy alias — /today permanently resolves to the Ramadan Journey Day 1. */
export const Route = createFileRoute("/today")({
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
