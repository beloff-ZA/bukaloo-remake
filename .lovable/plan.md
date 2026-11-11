# Task 1 of 2: Replace the Souk video only

## Change
In `src/routes/ramadan_.souk.tsx` only:
- Point the Souk clip at `https://www.youtube.com/shorts/a5FywNpePwc` (video ID `a5FywNpePwc`). The embed, Watch on YouTube link, Replay and Share all come from this one value, so they all switch together.
- Remove the old 42-second end limit (`SOUK_END_BOUND`) and stop passing it to the player. The new video gets no time limit, so it plays its full natural length.
- Keep everything else unchanged: both end images, the 3-second hold and crossfade, the WhatsApp link and tap area, buttons, layout and the player component.

Tests: update the existing Souk route test that pinned the old ID and the 42-second limit. It will now check the new ID and that no end limit applies. Player tests stay as they are.

## Validation
- Record the current commit SHA as the baseline before editing.
- Tests, type check and build.
- Preview on desktop and phone: the page loads, the embed uses `a5FywNpePwc` without an `end=` limit, and Watch on YouTube points to the new Short. Replay restarts the new clip and Share copies `https://youtu.be/a5FywNpePwc`.
- Try to play the real video through to the end. Then confirm Ar-Rahman, the 3-second hold, the crossfade to the WhatsApp poster, and that tapping the poster opens the unchanged channel link. If YouTube doesn't finish the video, I'll say so plainly.

## Limitations to note
- Without the end limit, the Shorts looping problem from before may come back for this clip. If it loops instead of ending, the end images won't appear. The brief says not to invent a duration, so this is left as is.
- I can't create a named tag like `checkpoint/souk-step1-youtube-replaced` because saving is handled automatically. I'll report the commit SHA, which can be restored from history under that name.
- Task 2 won't be started. Nothing will be published.
