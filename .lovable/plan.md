# Moon-Phase Ramadan Calendar Experience

Redesign the "During Ramadan" journey so the calendar visualises the moon's movement across the month, and so scanning the QR code drops the visitor straight into today's day — with the ability to look back, but never forward.

## The experience

```text
Scan QR  ->  /ramadan
              |
              v
     Night-sky hero (kept)
              |
              v
   TODAY'S DAY opens automatically
   e.g. Day 2 of the fast
              |
   [ < Day 1 ]   [ Day 2 today ]   [ Day 3 locked ]
              |
       Moon arc calendar
   (30 crescent tiles, waxing -> full -> waning)
```

- Landing on `/ramadan` opens the current day of the fast immediately — no extra tap.
- Days already passed are open and browsable. Today is highlighted. Future days are locked with a soft "unlocks at maghrib on <date>" note.
- Prev / Next arrows move between days; Next is disabled once you reach today.
- Before Ramadan begins, the experience opens on Day 1 as the start of the journey.

## Moon movement

- Each day tile renders a real crescent shape for that night's moon: a thin waxing crescent on day 1, growing to a full moon around day 14–15, then waning back to a thin crescent by day 30. Drawn with pure SVG (two overlapping circles / masked disc), no images.
- The tiles sit along a gentle arc rather than a plain square grid, so the month reads as the moon travelling across the sky. On small screens the arc collapses into a horizontally scrollable moon strip that auto-centres on today.
- Past moons glow gold; today's moon has a pulsing halo ring; future moons are dimmed and desaturated with a small lock.
- The open day's header shows its moon large, plus the moon-phase name (e.g. "Waxing crescent") and the Gregorian date.

## Day view

Keeps everything already built — reflection, Arabic + English verses, extra verses, Kaaba image, imam recitation audio, WhatsApp share, share image — with new prev/next navigation and the moon header above it.

## Technical notes

- New `src/lib/ramadan-calendar.ts`: Ramadan start date constant, `getCurrentDayNumber()` (clamped 1–30, returns 1 before the month starts), `getMoonPhase(day)` returning illumination fraction + phase name, and `getDateForDay(day)`.
- New `src/components/MoonPhase.tsx`: SVG moon rendered from an illumination fraction, sized via props.
- Rewrite `src/components/JourneyMap.tsx` into the arc/strip moon calendar, replacing the current `UNLOCKED_DAY = 1` hard lock with the date-derived unlock rule.
- `DayDetail.tsx` gains a moon header and prev/next controls; existing sharing/audio logic untouched.
- Selected day lives in the URL as `?day=N` so a shared link reopens the same day; out-of-range or future values clamp back to today.
- Locking is presentational only (prototype, no backend) — the date maths runs client-side.
- A `?demoDay=N` query param stays available so the journey can be demoed on any day during pitches.
