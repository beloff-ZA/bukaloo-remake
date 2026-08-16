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
            input: text.slice(0, 3800),
            voice: "onyx",
            instructions:
              "Speak as a well-spoken Arab man leading a quiet Ramadan prayer: deep, warm, resonant and reverent, never theatrical and never sung like a song. Begin the Arabic invocation slowly with a restrained, melodic tajweed-style cadence and authentic native Arabic articulation — emphatic consonants, long vowels, correct pronunciation of Bismillah, Assalamu alaykum, Allah, Qur'an, Ameen. Then transition naturally into calm, intimate spoken English for the guided prayer and reflection, as if speaking softly to one person. Recite the Arabic Qur'anic verses again in measured tajweed cadence, then their English translation gently and clearly. Leave thoughtful pauses between sections and after each sentence so it never feels rushed. No music, no instruments, no performance.",
            speed: 0.86,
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
