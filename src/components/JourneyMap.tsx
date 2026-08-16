import { useEffect, useRef } from "react";
import { Lock } from "lucide-react";
import { MoonPhase } from "@/components/MoonPhase";
import { dayMessages } from "@/lib/ramadan-data";
import { formatDayDate, getMoonPhase } from "@/lib/ramadan-calendar";

interface JourneyMapProps {
  selectedDay: number;
  currentDay: number;
  onSelectDay: (day: number) => void;
}

const ARC_HEIGHT = 44;

export function JourneyMap({ selectedDay, currentDay, onSelectDay }: JourneyMapProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const el = activeRef.current;
    const scroller = scrollerRef.current;
    if (!el || !scroller) return;
    scroller.scrollTo({
      left: el.offsetLeft - scroller.clientWidth / 2 + el.clientWidth / 2,
      behavior: "smooth",
    });
  }, [selectedDay]);

  const total = dayMessages.length;

  return (
    <div className="mx-auto w-full">
      <div className="mb-2 flex items-baseline justify-end px-2">
        <span className="text-[11px] tabular-nums tracking-[0.2em] text-night-muted">
          {String(currentDay).padStart(2, "0")} / {total}
        </span>
      </div>

      <div
        ref={scrollerRef}
        className="-mx-2 overflow-x-auto px-2 pb-4 [scrollbar-width:thin]"
        style={{ paddingTop: ARC_HEIGHT + 8 }}
      >
        <div className="flex min-w-max items-end gap-2 sm:gap-3">
          {dayMessages.map((day, index) => {
            const isLocked = day.day > currentDay;
            const isToday = day.day === currentDay;
            const isSelected = day.day === selectedDay;
            const lift = Math.sin((Math.PI * index) / (total - 1)) * ARC_HEIGHT;
            const liftPx = Math.round(lift);
            const { name } = getMoonPhase(day.day);

            return (
              <button
                key={day.day}
                ref={isSelected ? activeRef : undefined}
                type="button"
                disabled={isLocked}
                onClick={() => !isLocked && onSelectDay(day.day)}
                title={`Day ${day.day} · ${name}${isLocked ? " · locked" : ""}`}
                aria-label={
                  isLocked
                    ? `Day ${day.day}, ${name}, unlocks ${formatDayDate(day.day)}`
                    : `Day ${day.day}, ${name}`
                }
                aria-current={isSelected ? "true" : undefined}
                style={{ transform: `translateY(-${liftPx}px)` }}
                className={`relative flex w-[56px] shrink-0 flex-col items-center gap-1.5 rounded-full border px-1.5 py-3 transition duration-300 sm:w-[64px] ${
                  isLocked
                    ? "cursor-not-allowed border-white/5 bg-white/[0.03] text-night-muted opacity-60"
                    : isSelected
                      ? "border-accent/70 bg-accent/15 text-night-fg shadow-[0_0_30px_-6px_oklch(0.86_0.13_88_/_0.5)]"
                      : "border-night-border bg-white/[0.04] text-night-fg hover:-translate-y-1 hover:border-accent/60 hover:bg-accent/10"
                }`}
              >
                <span
                  className={`relative flex items-center justify-center ${
                    isLocked ? "text-night-muted" : "text-accent"
                  }`}
                >
                  {isToday && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 -m-1 animate-ping rounded-full border border-accent/70"
                    />
                  )}
                  <MoonPhase day={day.day} size={32} dim={isLocked} />
                </span>
                <span className="font-display text-sm font-semibold leading-none tabular-nums">
                  {day.day}
                </span>
                {isLocked ? (
                  <Lock className="h-3 w-3" aria-hidden="true" />
                ) : isToday ? (
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                ) : (
                  <span className="h-1.5 w-1.5 rounded-full bg-transparent" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      </div>

    </div>
  );
}
