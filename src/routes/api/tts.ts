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
              "Speak as a well-spoken Arab man from the Gulf delivering a Ramadan reflection in English with a refined, educated Arabic accent: deep, resonant and masculine, unhurried and profound, with warm reverence and gentle pauses between sentences. Pronounce Arabic and Islamic words with authentic native Arabic articulation — Allah, Ramadan, Qur'an, Insha'Allah, Alhamdulillah — using proper emphatic consonants and long vowels. Recite Quranic verses in classical tajweed style: measured, solemn, melodic cadence.",
            speed: 0.88,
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
