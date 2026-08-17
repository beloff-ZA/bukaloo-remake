import { useCallback, useEffect, useRef, useState } from "react";
import { Lock, ChevronLeft, ChevronRight, X, icons as lucideIcons, Moon } from "lucide-react";
import { dayMessages } from "@/lib/ramadan-data";
import { getJourneyStage } from "@/lib/journey-stages";

interface JourneyMapProps {
  selectedDay: number;
  currentDay: number;
  onSelectDay: (day: number) => void;
  /** Called when a still-locked day is tapped, so the page can acknowledge it. */
  onLockedDay?: (day: number) => void;
}

const ARC_HEIGHT = 44;
const HINT_KEY = "buka-ramadan-hint-dismissed";

export function JourneyMap({ selectedDay, currentDay, onSelectDay, onLockedDay }: JourneyMapProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const tileRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [showHint, setShowHint] = useState(false);
  const [cursor, setCursor] = useState<"grab" | "grabbing">("grab");
  const drag = useRef({ isDragging: false, startX: 0, startScrollLeft: 0, hasMoved: false });
  const lastVibratedDay = useRef<number | null>(null);

  // Hint: only show on the client after checking localStorage to avoid SSR mismatch.
  useEffect(() => {
    if (localStorage.getItem(HINT_KEY) !== "true") {
      setShowHint(true);
    }
  }, []);

  // Scroll the selected day into the centre of the rail.
  useEffect(() => {
    const scroller = scrollerRef.current;
    const el = tileRefs.current[selectedDay - 1];
    if (!scroller || !el) return;
    scroller.scrollTo({
      left: el.offsetLeft - scroller.clientWidth / 2 + el.clientWidth / 2,
      behavior: "smooth",
    });
  }, [selectedDay]);

  // Keep the arrow and edge-fade visibility in sync with the scroll position,
  // and give a short haptic pulse as each new day passes the centre point.
  const handleScroll = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    const { scrollLeft, clientWidth, scrollWidth } = scroller;
    setCanScrollLeft(scrollLeft > 4);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 4);

    if ("vibrate" in navigator && window.matchMedia("(pointer: coarse)").matches) {
      const centerX = scrollLeft + clientWidth / 2;
      let closestDay = 1;
      let closestDistance = Infinity;

      tileRefs.current.forEach((tile, index) => {
        if (!tile) return;
        const tileCenter = tile.offsetLeft + tile.clientWidth / 2;
        const distance = Math.abs(tileCenter - centerX);
        if (distance < closestDistance) {
          closestDistance = distance;
          closestDay = dayMessages[index].day;
        }
      });

      if (closestDay !== lastVibratedDay.current) {
        lastVibratedDay.current = closestDay;
        navigator.vibrate(12);
      }
    }
  }, []);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    handleScroll();
    scroller.addEventListener("scroll", handleScroll, { passive: true });
    return () => scroller.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  const setTileRef = useCallback((index: number) => (el: HTMLButtonElement | null) => {
    tileRefs.current[index] = el;
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    drag.current = {
      isDragging: true,
      startX: e.clientX,
      startScrollLeft: scroller.scrollLeft,
      hasMoved: false,
    };
    setCursor("grabbing");
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const scroller = scrollerRef.current;
    if (!scroller || !drag.current.isDragging) return;
    const delta = e.clientX - drag.current.startX;
    if (Math.abs(delta) > 3) {
      // Capture only once an actual drag starts, so simple taps still reach the tiles.
      if (!drag.current.hasMoved) {
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Capture can fail if the pointer already ended.
        }
      }
      drag.current.hasMoved = true;
    }
    scroller.scrollLeft = drag.current.startScrollLeft - delta;
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    drag.current.isDragging = false;
    setCursor("grab");
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // releasePointerCapture throws if the pointer was not captured.
    }
  };

  const handleTileClick = (day: number, isLocked: boolean) => {
    if (drag.current.hasMoved) {
      drag.current.hasMoved = false;
      return;
    }
    if (isLocked) {
      // Locked days never navigate or reveal content — they only acknowledge the tap.
      onLockedDay?.(day);
      return;
    }
    onSelectDay(day);
  };

  const scrollBy = (direction: -1 | 1) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    scroller.scrollBy({ left: direction * (scroller.clientWidth * 0.75), behavior: "smooth" });
  };

  const dismissHint = () => {
    setShowHint(false);
    localStorage.setItem(HINT_KEY, "true");
  };

  const total = dayMessages.length;

  return (
    <div className="mx-auto w-full">
      {showHint && (
        <div className="mb-3 flex items-center justify-between gap-3 rounded-full border border-night-border bg-white/[0.04] px-4 py-2">
          <p className="text-[11px] leading-relaxed text-night-muted">
            <span className="font-medium text-gold-etched">Drag</span> or tap the nights to explore
            the journey.
          </p>
          <button
            type="button"
            onClick={dismissHint}
            aria-label="Dismiss hint"
            className="shrink-0 rounded-full p-1 text-night-muted transition hover:text-night-fg"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div className="mb-2 flex items-baseline justify-end px-2">
        <span className="text-[11px] tabular-nums tracking-[0.2em] text-night-muted">
          {String(currentDay).padStart(2, "0")} / {total}
        </span>
      </div>

      <div className="relative">
        {/* Left arrow */}
        <button
          type="button"
          onClick={() => scrollBy(-1)}
          aria-label="Scroll days left"
          className={`absolute left-1 top-1/2 z-20 -translate-y-1/2 rounded-full border border-night-border bg-night-panel p-2.5 text-accent shadow-lg backdrop-blur transition ${
            canScrollLeft ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        {/* Right arrow */}
        <button
          type="button"
          onClick={() => scrollBy(1)}
          aria-label="Scroll days right"
          className={`absolute right-1 top-1/2 z-20 -translate-y-1/2 rounded-full border border-night-border bg-night-panel p-2.5 text-accent shadow-lg backdrop-blur transition ${
            canScrollRight ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        >
          <ChevronRight className="h-4 w-4" />
        </button>

        {/* Left edge fade */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 left-0 z-10 w-10 transition-opacity duration-300 sm:w-14 ${
            canScrollLeft ? "opacity-100" : "opacity-0"
          }`}
          style={{ background: "linear-gradient(to right, var(--night-panel), transparent)" }}
        />

        {/* Right edge fade */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 right-0 z-10 w-10 transition-opacity duration-300 sm:w-14 ${
            canScrollRight ? "opacity-100" : "opacity-0"
          }`}
          style={{ background: "linear-gradient(to left, var(--night-panel), transparent)" }}
        />

        <div
          ref={scrollerRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className={`-mx-2 overflow-x-auto px-2 pb-4 hide-scrollbar ${
            cursor === "grabbing" ? "cursor-grabbing select-none" : "cursor-grab"
          }`}
          style={{ paddingTop: ARC_HEIGHT + 8, touchAction: "pan-y" }}
        >
          <div className="flex min-w-max items-end gap-2 sm:gap-3">
            {dayMessages.map((day, index) => {
              const isLocked = day.day > currentDay;
              const isToday = day.day === currentDay;
              // Before Ramadan opens, Day 1 is still locked but signposted as first.
              const isNextToOpen = currentDay === 0 && day.day === 1;
              const isSelected = day.day === selectedDay;
              const lift = Math.sin((Math.PI * index) / (total - 1)) * ARC_HEIGHT;
              const liftPx = Math.round(lift);
              const stage = getJourneyStage(day.day);
              const name = stage?.title ?? `Day ${day.day}`;

              return (
                <button
                  key={day.day}
                  ref={setTileRef(index)}
                  type="button"
                  disabled={isLocked && !onLockedDay}
                  aria-disabled={isLocked ? "true" : undefined}
                  onClick={() => handleTileClick(day.day, isLocked)}
                  title={`Day ${day.day} · ${name}${isLocked ? " · locked" : ""}`}
                  aria-label={
                    isLocked
                      ? isNextToOpen
                        ? `Day ${day.day}, ${name}, locked. This is the first night and will unlock when Ramadan begins.`
                        : `Day ${day.day}, ${name}, locked. This day will unlock during Ramadan.`
                      : `Day ${day.day}, ${name}`
                  }
                  aria-current={isSelected ? "true" : undefined}
                  style={{ transform: `translateY(-${liftPx}px)` }}
                  className={`relative flex w-[64px] shrink-0 flex-col items-center gap-1.5 rounded-3xl border px-1.5 py-3 transition duration-300 active:scale-95 sm:w-[76px] ${
                    isLocked
                      ? isNextToOpen
                        ? "cursor-not-allowed border-accent/40 bg-accent/[0.07] text-night-muted opacity-90"
                        : "cursor-not-allowed border-white/5 bg-white/[0.03] text-night-muted opacity-60"
                      : isSelected
                        ? "border-accent/70 bg-accent/15 text-night-fg shadow-[0_0_30px_-6px_oklch(0.86_0.13_88_/_0.5)]"
                        : "border-night-border bg-white/[0.04] text-night-fg hover:-translate-y-1 hover:border-accent/60 hover:bg-accent/10"
                  }`}
                >
                  {/* Subtle nod to the gold-edged numbered doors on the Bu-Ka pack. */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-[3px] rounded-[1.3rem] border ${
                      isLocked ? "border-white/5" : "border-accent/20"
                    }`}
                  />
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute left-1/2 top-[2px] h-[3px] w-4 -translate-x-1/2 rounded-full ${
                      isLocked ? "bg-white/10" : "bg-accent/40"
                    }`}
                  />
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
                    {(() => {
                      const Icon =
                        (stage && (lucideIcons as Record<string, typeof Moon>)[stage.icon]) || Moon;
                      return (
                        <Icon
                          aria-hidden="true"
                          strokeWidth={1.4}
                          className={`h-7 w-7 ${isLocked ? "opacity-60" : ""}`}
                        />
                      );
                    })()}
                  </span>
                  <span className="font-display text-sm font-semibold leading-none tabular-nums">
                    {day.day}
                  </span>
                  <span
                    className={`line-clamp-2 min-h-[1.9em] px-0.5 text-center text-[8px] font-medium uppercase leading-[1.15] tracking-[0.04em] ${
                      isLocked ? "text-night-muted/70" : "text-gold-etched"
                    }`}
                  >
                    {name}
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
    </div>
  );
}
