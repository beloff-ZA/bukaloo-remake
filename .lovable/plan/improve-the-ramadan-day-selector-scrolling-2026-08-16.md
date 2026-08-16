Improve the Ramadan day-selector scrolling

Make the day rail feel like a physical, touch-first scroll strip on phones and a draggable track on desktop, with visible navigation cues and tactile feedback.

Changes

1. Drag-to-scroll
   - Add pointer-event handlers on the JourneyMap scroll container.
   - Support one-finger drag on touch and click-and-drag on desktop.
   - Apply `cursor-grab` / `cursor-grabbing` states and prevent vertical page scroll during horizontal drags.

2. Left/right arrow buttons
   - Add `ChevronLeft` / `ChevronRight` buttons at the rail edges.
   - Smooth-scroll the rail by one viewport width or to the next tile when tapped.
   - Hide or dim the arrow when its direction is at the limit.

3. Edge fade to show scrollability
   - Add a soft gradient mask at the left and right edges of the rail.
   - Fade the mask out when the rail reaches its limit in that direction.

4. Haptic feedback per day
   - Use the Vibration API (`navigator.vibrate`) on supported devices.
   - Track which day tile is currently passing the center of the rail.
   - Emit one short pulse (e.g. 8–12 ms) as each new day enters the active spot, throttled to avoid buzzing.

5. Visual polish
   - Keep the moon-arc shape but increase tile hit areas slightly.
   - Add a short "Drag to explore" hint on first view that can be dismissed.
   - Ensure the selected day is still auto-centred when the detail changes.

Technical notes

- The work stays inside `src/components/JourneyMap.tsx` and the `src/lib/ramadan-calendar.ts` helper is already available.
- No new npm dependencies are needed; use standard React events and the browser Vibration API.
- The haptic effect must be behind a capability check (`"vibrate" in navigator`) and not fire on desktop.
- The drag implementation should not break the existing click-to-select day behaviour.
- Arrows and edge fades must respect the existing dark/gold theme and glass-panel styling.
