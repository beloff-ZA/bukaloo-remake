import { createFileRoute } from "@tanstack/react-router";
import { DayDetail } from "@/components/DayDetail";
import { dayMessages } from "@/lib/ramadan-data";

export const Route = createFileRoute("/dev-day1-harness")({
  component: () => {
    const day = dayMessages[0]!;
    return (
      <div className="min-h-screen bg-night-deep px-4 py-8 text-night-fg">
        <div className="mx-auto max-w-5xl">
          <DayDetail day={day} onClose={() => {}} canPrev={false} canNext={false} />
        </div>
      </div>
    );
  },
});
