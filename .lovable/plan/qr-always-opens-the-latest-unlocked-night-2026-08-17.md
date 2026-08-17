# QR always opens the latest unlocked night

Right now the permanent QR (`/q/ramadan-day-1`) always redirects to `/ramadan?day=1`, because the destination is a fixed path stored with the campaign. This changes it so the QR opens whichever night is currently the latest unlocked one — day 10 today, day 11 tomorrow, and so on.

## Behaviour

- Scan the QR during Ramadan: lands on the current night (e.g. `/ramadan?day=10`), with the voice dua auto-start unchanged.
- Before Ramadan starts (or in preview simulation): lands on the highest night currently unlocked — today that is day 10.
- After Ramadan: lands on the post-Ramadan view as it does now.
- Manually shared links like `/ramadan?day=3` still open day 3; only the QR entry point becomes "latest night".

## Technical

- Move the preview unlock window (`SIMULATION_UNLOCKED_DAYS = 10`, currently inside `src/routes/ramadan.tsx`) into a shared module (e.g. `src/lib/schedule.ts`) so server and client agree on the same number.
- Add a small server helper that returns the current unlocked day: `max(schedule.dayNumber, SIMULATION_UNLOCKED_DAYS)` clamped to 1–30, and 0 when the phase is `post`.
- In `src/routes/q.$slug.ts`, when the resolved campaign's `destination_path` points at `/ramadan`, drop any hard-coded `day` param and append the computed current day instead. Non-Ramadan destinations keep their stored path untouched.
- `src/routes/ramadan.tsx` imports the shared constant rather than declaring it, so the day-picker and the QR redirect stay in sync.
- No database or schema changes; analytics tracking for `qr_open` stays exactly as-is.
