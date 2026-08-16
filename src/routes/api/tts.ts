import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/tts")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { text } = (await request.json()) as { text?: string };
        if (!text || typeof text !== "string") {
          return new Response("Missing text", { status: 400 });
        }

        const response = await fetch("https://ai.gateway.lovable.dev/v1/audio/speech", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env["LOVABLE_API_KEY"]}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "openai/gpt-4o-mini-tts",
            input: text.slice(0, 3500),
            voice: "onyx",
            instructions:
              "Speak as a calm, dignified imam delivering a Ramadan reflection: a deep, resonant male voice, unhurried and profound, with clear articulation, warm reverence, and gentle pauses between sentences. Recite Quranic verses with measured, solemn cadence.",
            speed: 0.9,
            stream_format: "sse",
            response_format: "pcm",
          }),
        });

        if (!response.ok) {
          const body = await response.text().catch(() => "");
          return new Response(body || "TTS failed", { status: response.status });
        }

        return new Response(response.body, {
          headers: { "Content-Type": "text/event-stream" },
        });
      },
    },
  },
});
