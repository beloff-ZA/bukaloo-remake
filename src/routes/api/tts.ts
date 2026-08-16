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
              "Speak as a warm, reverent male narrator reading a quiet Ramadan reflection. You are a narrator only, never a religious authority and never imitating any named person. Deliver the Arabic invocation and Qur'anic verses slowly, clearly and respectfully, with careful, natural Arabic articulation — emphatic consonants, long vowels, correct pronunciation of Bismillah, Assalamu alaykum, Allah, Qur'an, Ameen. Speak the English prayer, reflection and translations calmly and clearly enunciated, as if speaking softly to one person. Leave thoughtful pauses between sections and after each sentence so it never feels rushed. No music, no instruments, no singing, no dramatic performance.",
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
