import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { JourneyMap } from "@/components/JourneyMap";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/ramadan_/demo_/journey")({
  head: () => ({
    meta: [
      { title: "Day 1 Ramadan Journey — Bu-ka Meeting Demo" },
      { name: "description", content: "Explore Day 1 of the Bu-ka Ramadan meeting demo. Later days remain locked." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Day 1 Ramadan Journey — Bu-ka Meeting Demo" },
      { property: "og:description", content: "Explore Day 1 of the Bu-ka Ramadan meeting demo. Later days remain locked." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DemoJourney,
});

function DemoJourney() {
  const [notice, setNotice] = useState(false);

  return (
    <main className="min-h-dvh bg-night-deep px-4 py-8 text-night-fg sm:px-6 sm:py-14">
      <div className="mx-auto max-w-5xl">
        <Button asChild variant="ghost" className="mb-10 text-accent hover:bg-accent/10 hover:text-accent">
          <Link to="/ramadan/demo"><ArrowLeft /> Back to video</Link>
        </Button>
        <p className="text-xs font-semibold uppercase text-gold-etched">Meeting demo · Day 1</p>
        <h1 className="mt-4 font-display text-3xl text-accent sm:text-5xl">Ramadan Journey</h1>
        <p className="mt-4 mb-10 text-sm text-night-muted">Only Day 1 is available in this meeting demo.</p>
        <JourneyMap selectedDay={1} currentDay={1} onSelectDay={() => setNotice(false)} onLockedDay={() => setNotice(true)} />
        {notice && <p role="status" className="mt-5 text-center text-sm text-night-muted">Only Day 1 is available in this meeting demo.</p>}
      </div>
    </main>
  );
}