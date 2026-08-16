import { useState } from "react";
import { DayDetail } from "@/components/DayDetail";
import { dayMessages, type DayMessage } from "@/lib/ramadan-data";

export function JourneyMap() {
  const [selectedDay, setSelectedDay] = useState<DayMessage | null>(null);

  return (
    <div className="mx-auto w-full max-w-5xl">
      <div className="mb-8 text-center">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Ramadan Journey Map
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Select a day to open its extended message and reflection.
        </p>
      </div>

      <div className="grid grid-cols-5 gap-2 sm:grid-cols-6 md:grid-cols-10 md:gap-3">
        {dayMessages.map((day) => (
          <button
            key={day.day}
            type="button"
            aria-label={`Day ${day.day}`}
            onClick={() => setSelectedDay(day)}
            className={`group flex flex-col items-center justify-center rounded-xl border p-2 transition hover:shadow-md sm:p-3 ${
              day.hasVoiceClip
                ? "border-accent bg-accent/10 hover:bg-accent/20"
                : "border-border bg-card hover:border-primary/30 hover:bg-primary/5"
            }`}
          >
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Day</span>
            <span className="text-lg font-semibold text-foreground sm:text-xl">{day.day}</span>
            {day.hasVoiceClip && (
              <span className="mt-1 text-[9px] font-medium uppercase tracking-wider text-primary">
                Voice
              </span>
            )}
          </button>
        ))}
      </div>

      {selectedDay && (
        <div className="mt-8">
          <DayDetail day={selectedDay} onClose={() => setSelectedDay(null)} />
        </div>
      )}
    </div>
  );
}
