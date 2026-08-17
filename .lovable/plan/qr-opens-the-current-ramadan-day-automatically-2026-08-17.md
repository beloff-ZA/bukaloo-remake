# QR opens the current Ramadan day automatically

One permanent QR (`https://bu-ka.co.za/q/ramadan`) that always opens whichever day the journey is on, driven by a configurable start date.

## Subtitle

Change the line under "My Ramadan Journey" to exactly `30 Days of Reflection` (no full stop, "Days" not "nights") for both the pre and during phases.

## Start date and day calculation

Set the active Ramadan campaign's start date to **8 August 2026** in Africa/Johannesburg. This lives in the database (campaign record), so Trevor can replace it with the confirmed Ramadan date later without touching code or reprinting the QR.

Current day = calendar days since start + 1, clamped to 30:
- 17 Aug 2026 → Day 10
- 18 Aug 2026 → Day 11
- 19 Aug 2026 → Day 12

The existing 10-day preview simulation constant is switched off so the real date calculation is the single source of truth.

## QR routing

- Add an active `ramadan` QR code pointing at `/ramadan`, so `https://bu-ka.co.za/q/ramadan` works. The existing `/q/ramadan-day-1` link keeps working and behaves the same way.
- `/q/ramadan` redirects to `/ramadan?day={currentDay}&source=qr`. Today that is `/ramadan?day=10&source=qr`.
- Every hard-coded `day=1` fallback in the QR route is replaced by the calculated current day, including the unknown/invalid-slug fallbacks. The `day` value in the URL always wins on the page; no local-storage or default-to-Day-1 state is applied.

## Unlocking

Days 1 through the current day are open; later days stay locked. Today: 1–10 open, 11–30 locked. Tomorrow Day 11 unlocks by itself.

## Analytics

The `qr_open` event is recorded before the redirect (as today) and now also stores the calculated Ramadan day, so scans can be reported by day. Scan date and timestamp are already stored server-side in SA time; `source=qr` travels in the URL.

## Technical notes

- Migration: `update campaigns set actual_start_date = '2026-08-08'` for the active Ramadan campaign; insert the `ramadan` slug into `qr_campaigns` (active, primary, destination `/ramadan`).
- `src/lib/schedule.ts`: `SIMULATION_UNLOCKED_DAYS` → 0 so `currentUnlockedDay` follows the resolved schedule only.
- `src/routes/q.$slug.ts`: compute the day once, use it for all redirect paths, append `source=qr`, and pass `dayNumber` into `recordEvent`.
- `src/routes/ramadan.tsx`: accept an optional `source` search param, update the subtitle string.
- No design, content, audio, branding or layout changes; nothing is published.
