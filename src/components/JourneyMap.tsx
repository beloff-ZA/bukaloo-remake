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
      <div className="mb-6 text-center">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          The Moon&apos;s Journey
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          Follow the crescent as it grows and fades across the thirty nights. Today&apos;s moon opens
          on its own — past nights stay open to revisit.
        </p>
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
                className={`relative flex w-[58px] shrink-0 flex-col items-center gap-1 rounded-2xl border px-1.5 py-2 transition duration-200 sm:w-[66px] ${
                  isLocked
                    ? "cursor-not-allowed border-border/50 bg-muted/20 text-muted-foreground"
                    : isSelected
                      ? "border-accent bg-accent/20 text-accent-foreground shadow-elegant"
                      : "border-accent/40 bg-accent/5 text-foreground hover:-translate-y-1 hover:border-accent hover:bg-accent/15"
                }`}
              >
                <span className="text-[9px] uppercase tracking-widest text-muted-foreground">
                  Day
                </span>
                <span className="text-sm font-semibold leading-none">{day.day}</span>
                <span
                  className={`relative flex items-center justify-center ${
                    isLocked ? "text-muted-foreground" : "text-accent"
                  }`}
                >
                  {isToday && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 -m-1 animate-ping rounded-full border border-accent/70"
                    />
                  )}
                  <MoonPhase day={day.day} size={30} dim={isLocked} />
                </span>
                {isLocked && <Lock className="h-3 w-3" aria-hidden="true" />}
                {isToday && (
                  <span className="text-[8px] font-semibold uppercase tracking-widest text-primary">
                    Today
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <p className="mt-1 text-center text-[11px] text-muted-foreground">
        Swipe the sky to look back over the nights you have already fasted.
      </p>
    </div>
  );
}
