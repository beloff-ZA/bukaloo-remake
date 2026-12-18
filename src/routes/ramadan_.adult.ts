import { createFileRoute } from "@tanstack/react-router";

/** Printed adult QR: temporary redirect to the current YouTube clip. */
export function adultRedirect(): Response {
  return new Response(null, {
    status: 302,
    headers: {
      Location: "https://youtube.com/shorts/7sQXOqO1ih4?si=gwWFdxcapLqKUR9Q",
      "Cache-Control": "no-store",
    },
  });
}

export const Route = createFileRoute("/ramadan_/adult")({
  server: { handlers: { GET: () => adultRedirect(), HEAD: () => adultRedirect() } },
});
