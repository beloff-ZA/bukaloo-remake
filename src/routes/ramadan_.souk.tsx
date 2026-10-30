import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { YouTubePlayer } from "@/components/YouTubePlayer";
import { parseYouTubeId } from "@/lib/youtube";
import { track } from "@/lib/analytics";
import day1EndCard from "@/assets/day1-iftar-end-screen.png.asset.json";

/**
 * Public Souk video — mirrors /ramadan/demo with a different clip. Static: no
 * schedule/DB reads, never unlocks days. Journey destination stays Day 1-only.
 */
export const SOUK_CLIP_URL = "https://youtube.com/shorts/3ZHDlNTTW1w?si=jOq2FKBet_UcyIPn";
export const SOUK_VIDEO_ID = parseYouTubeId(SOUK_CLIP_URL) ?? "3ZHDlNTTW1w";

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
    links: [{ rel: "preload", as: "image", href: day1EndCard.url }],
  }),
  component: RamadanSoukPage,
});

function RamadanSoukPage() {
  const [replayKey] = useState(0);
  const navigate = useNavigate();
  useEffect(() => {
    track("page_view", { key: "ramadan-souk" });
  }, []);

  return (
    <main className="fixed inset-0 h-dvh w-screen overflow-hidden bg-video-screen text-night-fg">
      <YouTubePlayer
        key={replayKey}
        videoId={SOUK_VIDEO_ID}
        day={1}
        title="Ramadan Calendar Experience"
        clipKey="souk"
        clipLabel="Ramadan Calendar Experience video"
        watchUrl={`https://youtu.be/${SOUK_VIDEO_ID}`}
        onContinue={() => void navigate({ to: "/ramadan/demo/journey" })}
        immersive
        autoPlay
        endScreenUrl={day1EndCard.url}
        endScreenAlt="Day 1 Iftar reflection and Ar-Raheem — The Most Merciful"
      />
    </main>
  );
}
