import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { NativeYouTubePlayer, type FollowUpCard } from "@/components/NativeYouTubePlayer";
import { parseYouTubeId } from "@/lib/youtube";
import { track } from "@/lib/analytics";
import whatsappCard from "@/assets/souk-whatsapp-channel-invitation.jpg.asset.json";

/**
 * Public Souk video — mirrors /ramadan/demo with a different clip. Static: no
 * schedule/DB reads, never unlocks days. End actions: Play again, Share, Return to home.
 */
export const SOUK_CLIP_URL = "https://www.youtube.com/shorts/a5FywNpePwc";
export const SOUK_VIDEO_ID = parseYouTubeId(SOUK_CLIP_URL) ?? "a5FywNpePwc";

export const SOUK_WHATSAPP_URL = "https://whatsapp.com/channel/0029VbDvQ3A0QeadypDjnV3q";

/** Shown directly when the video ends: the WhatsApp invitation (1054×1492). */
export const SOUK_FOLLOW_UP: FollowUpCard = {
  url: whatsappCard.url,
  alt: "Join our WhatsApp Channel. Tap on the Ramadan Calendar below in order to receive updates on when the calendar will be available and where to find it. The tapping instruction is written in purple, with a purple arrow pointing down at the Bu-ka Ramadan Calendar on a table at sunset.",
  width: 1054,
  height: 1492,
  delayMs: 0,
  reveal: { background: "var(--gradient-souk-sunset)", blurredBackdrop: true, durationMs: 750 },
  link: {
    href: SOUK_WHATSAPP_URL,
    label: "Bu-ka Ramadan Calendar — join our WhatsApp channel (opens in a new tab)",
    // The calendar box in the image: x 70–862, y 783–1368 px.
    rect: { left: 6.6, top: 52.5, width: 75.2, height: 39.2 },
  },
};

const TITLE = "Bu-ka Ramadan Calendar Experience";
const DESC =
  "Watch the Bu-ka Ramadan Calendar Experience video, then tap the calendar to join the Bu-ka WhatsApp channel.";

export const Route = createFileRoute("/ramadan_/souk")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: RamadanSoukPage,
});

function RamadanSoukPage() {
  const [replayKey] = useState(0);
  useEffect(() => {
    track("page_view", { key: "ramadan-souk" });
  }, []);

  return (
    <main className="fixed inset-0 h-dvh w-screen overflow-hidden bg-video-screen text-night-fg">
      <h1 className="sr-only">{TITLE}</h1>
      <p className="sr-only">{DESC}</p>
      <NativeYouTubePlayer
        key={replayKey}
        videoId={SOUK_VIDEO_ID}
        day={1}
        clipKey="souk"
        clipLabel="Ramadan Calendar Experience video"
        watchUrl={`https://www.youtube.com/shorts/${SOUK_VIDEO_ID}`}
        followUpCard={SOUK_FOLLOW_UP}
      />
    </main>
  );
}
