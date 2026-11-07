import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { NativeYouTubePlayer, type FollowUpCard } from "@/components/NativeYouTubePlayer";
import { parseYouTubeId } from "@/lib/youtube";
import { track } from "@/lib/analytics";
import soukEndCard from "@/assets/souk-ar-rahman-end-screen.png.asset.json";
import whatsappCard from "@/assets/souk-whatsapp-channel-invitation.jpg.asset.json";

/**
 * Public Souk video — mirrors /ramadan/demo with a different clip. Static: no
 * schedule/DB reads, never unlocks days. End actions: Play again, Share, Return to home.
 */
export const SOUK_CLIP_URL = "https://youtube.com/shorts/3ZHDlNTTW1w?si=jOq2FKBet_UcyIPn";
export const SOUK_VIDEO_ID = parseYouTubeId(SOUK_CLIP_URL) ?? "3ZHDlNTTW1w";
/**
 * YouTube `end` bound for this exact clip (full length 41.64s, so nothing is cut).
 * It makes the Shorts-style embed report ENDED instead of looping. Bound to the
 * video ID: a different clip gets no bound until its own length is checked.
 */
export const SOUK_END_BOUND = { videoId: "3ZHDlNTTW1w", endSeconds: 42 } as const;

export const SOUK_WHATSAPP_URL = "https://whatsapp.com/channel/0029VbDvQ3A0QeadypDjnV3q";

/** After the Ar-Rahman still is held 3s, crossfade to the WhatsApp invitation (1054×1492). */
export const SOUK_FOLLOW_UP: FollowUpCard = {
  url: whatsappCard.url,
  alt: "Join our WhatsApp Channel. Tap on the Ramadan Calendar below in order to receive updates on when the calendar will be available and where to find it. The tapping instruction is written in purple, with a purple arrow pointing down at the Bu-ka Ramadan Calendar on a table at sunset.",
  width: 1054,
  height: 1492,
  delayMs: 3000,
  link: {
    href: SOUK_WHATSAPP_URL,
    label: "Bu-ka Ramadan Calendar — join our WhatsApp channel (opens in a new tab)",
    // The calendar box in the image: x 70–862, y 783–1368 px.
    rect: { left: 6.6, top: 52.5, width: 75.2, height: 39.2 },
  },
};

const TITLE = "Bu-ka Ramadan Calendar Experience";
const DESC = "Watch the Bu-ka Ramadan Calendar Experience video.";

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
    links: [{ rel: "preload", as: "image", href: soukEndCard.url }],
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
      <NativeYouTubePlayer
        key={replayKey}
        videoId={SOUK_VIDEO_ID}
        day={1}
        clipKey="souk"
        clipLabel="Ramadan Calendar Experience video"
        watchUrl={`https://www.youtube.com/shorts/${SOUK_VIDEO_ID}`}
        endScreenUrl={soukEndCard.url}
        endBound={SOUK_END_BOUND}
        followUpCard={SOUK_FOLLOW_UP}
        endScreenAlt="Ramadan 2027, 1448 AH — Today's Name of Allah: Ar-Rahman, The Most Gracious. Sunset mosque scene with a lantern and prayer beads."
      />
    </main>
  );
}
