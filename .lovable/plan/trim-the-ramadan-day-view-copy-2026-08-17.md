# Trim the Ramadan day view copy

## What changes

1. Heading: "My Special Ramadan Journey" becomes "My Ramadan Journey" (all phases).
2. Day header line: remove the moon-phase wording and date, leaving only "Day 1" ... "Day 30".
3. Remove the "Voice-guided prayer" gold pill badge from the hero.
4. Remove the title and caption text beside the play button, so the player shows just the play control (and volume icon).

Everything else stays: audio playback, QR auto-start, box message, share/download, day navigation and locking.

## Technical notes

- `src/routes/ramadan.tsx`: update the phase heading strings.
- `src/components/DayDetail.tsx`: drop the `{moon.name} · {formatDayDate(...)}` line (and now-unused imports), drop the `hasVoiceClip` badge block, and pass empty title/caption — or render the player without the text column.
- `src/components/AudioPlayer.tsx`: make the text block conditional so an empty title/caption renders no text area, keeping the button layout clean.
