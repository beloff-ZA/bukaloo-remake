# Auto-play the Day 1 clip on the meeting demo page

## Goal
On the public demo page (/ramadan/demo), the Day 1 clip starts playing automatically as soon as the page loads — no tap needed where the browser allows it.

## Changes
1. **Turn on auto-start for the demo only** — in `src/routes/ramadan_.demo.tsx`, change `autoStart={false}` to `autoStart={true}` on the Day 1 view. The live /ramadan page keeps its current behavior.
2. **Muted autoplay fallback** — browsers (especially phones) block auto-playing sound. In `src/components/YouTubePlayer.tsx`, when auto-starting, begin the clip muted so it plays reliably, with a visible "Tap for sound" control that unmutes. If the browser still blocks playback, the existing "Tap to play" button shows as it does today.
3. **Keep everything else unchanged** — end-of-clip buttons (Play Again / Continue / Share), the per-browser completion marker, error retry, live-day locks, admin, and the production schedule are untouched.

## Checks
- Run the existing player tests plus a new test asserting the demo auto-starts (mocked YouTube player).
- Verify in the preview that /ramadan/demo starts the clip on load and that /ramadan (live) is unchanged.

## Notes
- Real autoplay-with-sound cannot be guaranteed on mobile browsers; muted autoplay with a sound button is the standard, reliable approach.
- Nothing will be published; you publish after reviewing.
