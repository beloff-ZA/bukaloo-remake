# Restyle the Crystal Bowtique logo button

## What changes
Only the Crystal Bowtique logo link on the Where to find it page.

- Default: Bu-ka purple background (same as the "Shop online" button) with a gold border.
- Hover (desktop): background fades to white, border fades to Bu-ka purple. The existing small lift, press-down and focus ring stay.
- Phone tap: same white/purple feedback while pressed, then back to purple/gold.
- Logo file, size, link, new-tab behaviour, label and the "Visit a store" popup stay untouched.

## Two things found while checking
1. **The standard Bu-ka buttons have no gold border today.** The site's gold is the accent colour already used for thin dividers and the outlined circle button on the homepage (1px border). I'll use that same gold at full strength with the same 1px thickness.
2. **Contrast problem:** the Crystal Bowtique logo is black lettering. On the deep Bu-ka purple it will be very hard to read (roughly 1.3:1, far below the 3:1 minimum for logos/graphics). It reads well on the white hover state. As instructed, I won't recolour the logo — I'll report this after checking, and you can decide whether to request a white/gold version of the logo from Crystal Bowtique.

## Technical details
- File: `src/routes/where-to-find-it.tsx`, the `<a>` className only.
- Replace `border-accent/40 bg-card hover:border-primary/40` with `border-accent bg-primary hover:bg-card hover:border-primary active:bg-card active:border-primary`; keep `rounded-2xl`, `transition duration-200`, translate/scale and motion-reduce classes. "White" uses the existing near-white `card` token (no new colour value).
- External-link badge stays as is (visible on both states).
- Verify with Playwright: desktop hover screenshot, phone (375px) tap/press screenshot, link URL unchanged. Run tests, commit, no publish.
