import { createFileRoute } from "@tanstack/react-router";

/** Printed kids QR: exact-path 302 to the existing Souk experience, query preserved. */
export function kidsRedirect(requestUrl: string): Response {
  const url = new URL(requestUrl);
  const target = new URL("/ramadan/souk", url.origin);
  target.search = url.search;
  return new Response(null, { status: 302, headers: { Location: target.toString() } });
}

export const Route = createFileRoute("/ramadan_/kids")({
  server: { handlers: { GET: ({ request }) => kidsRedirect(request.url) } },
});
