# Day 1 video: start with sound on a "Play with Sound" tap (no muted autoplay)

## Goal
After scanning the QR code, the Day 1 demo video stays still until the visitor taps a clear **Play with Sound** button. The video then plays from the start with sound. It never plays muted.

## Why there's a button and no timed start
Phone and desktop browsers block sound unless the person has tapped the page. A timed start (a countdown, for example) would either be blocked or play muted, so it can't promise sound on every device. A single tap is the only method that reliably starts video and sound together, so this plan uses it.

## Changes
1. **Demo page (/ramadan/demo, which is also where the QR demo link lands)**: turn off autoplay. The page loads as before, filling the screen with no header, but it shows a large centered **Play with Sound** button on the dark screen.
2. **Tapping the button**: the video loads and starts from 0:00 with sound on, directly from that tap. While it loads, a spinner shows on the button.
3. **Remove muted play entirely**: the player never starts muted. The "Tap for sound" button and the muted-start setting are removed.
4. **If the device still blocks playback** (rare: low-power mode, an old browser): the button comes back as "Play with Sound" so one more tap starts it. Nothing plays silently. The existing "could not be loaded — tap to try again" message stays.
5. **Unchanged**: fullscreen button, the end image with Ar-Raheem, the end buttons (Play Again, Share, Ramadan Journey), Play Again restarting with sound, Share sending only the YouTube link, the normal /ramadan page (already tap-to-play), locks, admin and the schedule.

## Checks
- Update the player tests: nothing plays before the tap, playback starts unmuted after the tap (no mute call, no mute setting), the "Tap for sound" button is gone, and the end screen still works.
- Run the tests and the type check. In a desktop and a phone-sized browser, confirm the demo shows only the Play with Sound button on load and that the real video starts after a tap.
- Not publishing. You publish after you review.

## Technical details
- `YouTubePlayer`: remove the `autoPlay` prop, the `muted` state, `handleUnmute` and the Volume2 button. Always pass `mute: 0`. Call `unMute()` and then `playVideo()` in `onReady`. Change the idle label to "Play with Sound" in immersive mode. If the state doesn't reach playing within about 3 seconds of ready, return to idle so the tap can be retried.
- `ramadan_.demo.tsx`: remove `autoPlay`.
- Update AGENTS.md and project notes: the demo now uses tap-to-play with sound, and muted autoplay is forbidden. Also save this as a project memory rule.
