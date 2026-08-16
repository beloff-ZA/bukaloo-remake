import { useState } from "react";
import { Lock } from "lucide-react";
import { DayDetail } from "@/components/DayDetail";
import { dayMessages, type DayMessage } from "@/lib/ramadan-data";

const UNLOCKED_DAY = 1;

export function JourneyMap() {
  const [selectedDay, setSelectedDay] = useState<DayMessage | null>(null);

  return (
    <div className="mx-auto w-full max-w-5xl">
      <div className="mb-8 text-center">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Ramadan Journey Map
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          Thirty days, thirty reflections. Open a day to read, listen and share.
        </p>
      </div>

      <div className="grid grid-cols-5 gap-2 sm:grid-cols-6 md:grid-cols-10 md:gap-3">
        {dayMessages.map((day) => {
          const isLocked = day.day !== UNLOCKED_DAY;
          return (
            <button
              key={day.day}
              type="button"
              aria-label={isLocked ? `Day ${day.day} locked` : `Day ${day.day}`}
              disabled={isLocked}
              onClick={() => !isLocked && setSelectedDay(day)}
              className={`group relative flex aspect-square flex-col items-center justify-center rounded-2xl border p-2 transition duration-200 sm:p-3 ${
                isLocked
                  ? "cursor-not-allowed border-border/60 bg-muted/30 text-muted-foreground"
                  : "border-accent/60 bg-accent/10 text-foreground shadow-sm hover:-translate-y-0.5 hover:border-accent hover:bg-accent/20 hover:shadow-elegant"
              }`}
            >
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Day</span>
              <span className="text-lg font-semibold sm:text-xl">{day.day}</span>
              {isLocked ? (
                <Lock className="mt-1 h-3 w-3 text-muted-foreground" aria-hidden="true" />
              ) : day.hasVoiceClip ? (
                <span className="mt-1 text-[9px] font-medium uppercase tracking-wider text-primary">
                  Voice
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {selectedDay && (
        <div className="mt-8">
          <DayDetail day={selectedDay} onClose={() => setSelectedDay(null)} />
        </div>
      )}
    </div>
  );
}
