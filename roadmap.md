# Roadmap

## In progress
- [ ] Preview-only YouTube video demo (Trevor's Friday email workflow)
  - [ ] Nullable `youtube_url` on `content_items` (30 Ramadan days)
  - [ ] Admin day editor: YouTube URL field (watch / Shorts / youtu.be accepted, normalized to video ID)
  - [ ] Seed Day 1 draft clip: https://youtube.com/shorts/CJ3TjN3LImI (draft/demo, not approved)
  - [ ] Days 2–30: empty, "Clip link pending" state
  - [ ] YouTube IFrame Player API component: ready/ended/error states, no loop, tap-to-play fallback
  - [ ] After first completed playback: Play Again / Continue to the Ramadan Journey / Share
  - [ ] Share: Web Share API with copy-link fallback (Bu-Ka page/clip link)
  - [ ] Per-browser/per-day completion marker (no surprise autoplay on refresh; replay always allowed)
  - [ ] Admin preview/demo mode to view any of the 30 days without changing live unlock rules
  - [ ] Verify routes + mobile/desktop states, build/lint checks, report credits

## Done
- [x] QR `/q/ramadan` auto-routes to current calculated day (sim start 8 Aug 2026)
- [x] Subtitle "30 Days of Reflection", removed "BU-KA RAMADAN" label
