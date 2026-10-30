import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { NativeYouTubePlayer } from "@/components/NativeYouTubePlayer";
import { parseYouTubeId } from "@/lib/youtube";
import { track } from "@/lib/analytics";
import soukEndCard from "@/assets/souk-ar-rahman-end-screen.png.asset.json";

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
        endScreenAlt="Ramadan 2027, 1448 AH — Today's Name of Allah: Ar-Rahman, The Most Gracious. Sunset mosque scene with a lantern and prayer beads."
      />
    </main>
  );
}
