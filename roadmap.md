# Roadmap

## Done
- QR auto-routing: /q/ramadan resolves the current day from the admin-set start date (8 Aug 2026), source=qr, analytics logged.
- Subtitle "30 Days of Reflection"; "BU-KA RAMADAN" label removed.
- YouTube clip demo (preview only, not published):
  - `content_items.youtube_url` (nullable) + Day 1 seeded with Trevor's draft Shorts link; Days 2–30 pending.
  - `src/lib/youtube.ts` — watch/Shorts/youtu.be URL → video ID.
  - `src/components/YouTubePlayer.tsx` — IFrame API, no loop, tap-to-play, ended → Play Again / Continue to the Ramadan Journey / Share (Web Share + copy fallback), per-browser/per-day completion marker, error state.
  - DayDetail "Today's clip" section; "Clip link pending" state.
  - Admin: YouTube clip URL field in the day editor (validated), demo preview day selector (?demo=1) that never touches live unlocks.
  - Analytics events: video_play, video_complete, video_replay.

## Open / waiting on client
- Days 2–30 clip links — blocked until Trevor/Shireen supply them.
- Day 1 clip is a draft/demo, not client-approved final content.
- Share currently shares the Bu-Ka day link; Trevor asked it to share the YouTube link with extended message once that functionality is agreed.
- Download/Save content + format still to be agreed with the client.
