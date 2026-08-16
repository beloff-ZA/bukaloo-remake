import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { RamadanHeader } from "@/components/RamadanHeader";
import { JourneyMap } from "@/components/JourneyMap";
import { PreRamadan } from "@/components/PreRamadan";
import { PostRamadan } from "@/components/PostRamadan";
import { DEFAULT_PHASE, isValidPhase, getCurrentPhase, PHASE_LABELS, PHASE_DESCRIPTIONS, type Phase } from "@/lib/ramadan-data";

const searchSchema = z.object({
  phase: z.enum(["pre", "during", "post"]).optional(),
});

export const Route = createFileRoute("/ramadan")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Bu-ka Ramadan QR Experience" },
      { name: "description", content: PHASE_DESCRIPTIONS[DEFAULT_PHASE] },
      { property: "og:title", content: "Bu-ka Ramadan QR Experience" },
      { property: "og:description", content: PHASE_DESCRIPTIONS[DEFAULT_PHASE] },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: "Bu-ka Ramadan QR Experience" },
      { name: "twitter:description", content: PHASE_DESCRIPTIONS[DEFAULT_PHASE] },
    ],
  }),
  component: RamadanPage,
});

function RamadanPage() {
  const { phase: searchPhase } = Route.useSearch();
  const phase: Phase = searchPhase && isValidPhase(searchPhase) ? searchPhase : getCurrentPhase();

  return (
    <div className="min-h-screen bg-background">
      <RamadanHeader phase={phase} />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            {PHASE_LABELS[phase]}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">{PHASE_DESCRIPTIONS[phase]}</p>
        </div>

        {phase === "pre" && <PreRamadan />}
        {phase === "during" && <JourneyMap />}
        {phase === "post" && <PostRamadan />}
      </main>
    </div>
  );
}
