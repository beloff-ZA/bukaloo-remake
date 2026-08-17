# Ramadan page copy tidy-up

Goal: Remove the superfluous "BU-KA RAMADAN" label above the heading and ensure the subtitle under "My Ramadan Journey" reads exactly "30 Days of Reflection".

## Changes

1. Remove the label above the heading
   - In `src/routes/ramadan.tsx`, remove the `<span>` element that contains the Moon icon and "Bu-ka Ramadan" text above the `<h1>` heading.
   - Remove the now-unused `Moon` import from `lucide-react` if nothing else in the file uses it.

2. Verify the subtitle copy
   - Confirm `src/routes/ramadan.tsx` DESCRIPTIONS already uses exactly "30 Days of Reflection" with no trailing full stop.
   - If any other file (e.g. metadata descriptions, head meta tags) still says "30 nights of reflection." with the full stop, update it to match exactly.

3. Verify in preview
   - Load the dev preview of `/ramadan` and confirm:
     - The "Bu-ka Ramadan" label above the heading is gone.
     - The subtitle below "My Ramadan Journey" reads exactly "30 Days of Reflection".
     - No other layout or content is affected.

## Notes

- No QR, campaign, date, routing, audio, or design changes are required.
- The project remains in preview; no publishing is needed.
