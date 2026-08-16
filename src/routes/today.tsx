import { createFileRoute, redirect } from "@tanstack/react-router";

/** Legacy alias — /today permanently resolves to the canonical /daily-prayers. */
export const Route = createFileRoute("/today")({
  validateSearch: (search: Record<string, unknown>) => ({
    qr: typeof search["qr"] === "string" ? search["qr"].slice(0, 64) : undefined,
    d: typeof search["d"] === "string" ? search["d"].slice(0, 5) : undefined,
  }),
  beforeLoad: ({ search }) => {
    throw redirect({ to: "/daily-prayers", search, replace: true });
  },
});