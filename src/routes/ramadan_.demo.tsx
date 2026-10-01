import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { RotateCcw } from "lucide-react";
import { YouTubePlayer } from "@/components/YouTubePlayer";
import { Button } from "@/components/ui/button";
import { parseYouTubeId } from "@/lib/youtube";
import { track } from "@/lib/analytics";
import day1EndCard from "@/assets/day1-iftar-end-screen.png.asset.json";

/**
 * Public meeting demo — Day 1 only. Static: it reads no campaign schedule,
 * no admin data and never unlocks Days 2–30. The live /ramadan locks are
 * unaffected.
 */
export const DEMO_DAY = 1;
export const DEMO_DAY1_CLIP_URL = "https://youtube.com/shorts/PQLszZ75Yb0?si=zoEwOrzyOjJTPu5z";

const TITLE = "Bu-ka Ramadan — Meeting demo, Day 1";
const DESC = "Watch the Day 1 Bu-ka Ramadan video.";

export const Route = createFileRoute("/ramadan_/demo")({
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
  component: RamadanDemoPage,
});

function RamadanDemoPage() {
  const [atTable, setAtTable] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const navigate = useNavigate();
  useEffect(() => {
    track("page_view", { key: "ramadan-demo" });
  }, []);

  return (
    <main className="fixed inset-0 h-dvh w-screen overflow-hidden bg-video-screen text-night-fg">
      {atTable ? (
        <section className="flex h-full flex-col items-center justify-center gap-6 px-6 text-center" aria-label="Return to Table">
          <p className="font-display text-3xl text-accent">Enjoy your Iftar</p>
          <Button type="button" variant="outline" onClick={() => { setReplayKey((n) => n + 1); setAtTable(false); }} className="border-accent/50 bg-video-screen text-accent hover:bg-accent/15 hover:text-accent">
            <RotateCcw /> Play Again
          </Button>
        </section>
      ) : <YouTubePlayer
        key={replayKey}
        videoId={parseYouTubeId(DEMO_DAY1_CLIP_URL) ?? "PQLszZ75Yb0"}
        day={DEMO_DAY}
        title="Day 1"
        onContinue={() => void navigate({ to: "/ramadan-demo-journey" })}
        onReturnToTable={() => setAtTable(true)}
        autoPlay
        immersive
        endScreenUrl={day1EndCard.url}
        endScreenAlt="Day 1 Iftar reflection and Ar-Raheem — The Most Merciful"
      />}
    </main>
  );
}
