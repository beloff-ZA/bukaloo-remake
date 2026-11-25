# Restyle the Crystal Bowtique logo button

## What changes
Only the Crystal Bowtique logo link on the Where to find it page.

- Default: Bu-ka purple background (same as the "Shop online" button) with a gold border.
- Hover (desktop): background fades to white, border fades to Bu-ka purple. The existing small lift, press-down and focus ring stay.
- Phone tap: same white/purple feedback while pressed, then back to purple/gold.
- Logo appears white by default and black on hover/tap.
- Logo file, size, link, new-tab behaviour, label and the "Visit a store" popup stay untouched.

## Two things found while checking
1. **The standard Bu-ka buttons have no gold border today.** The site's gold is the accent colour already used for thin dividers and the outlined circle button on the homepage (1px border). I'll use that same gold at full strength with the same 1px thickness.
2. **Logo colour flips with the button:** the logo shows white on the purple default, and its original black on white when hovered, tapped or pressed. This is done by the page displaying the logo inverted, so the logo file itself is never edited or regenerated, and transparency, size and proportions stay identical. Both states give strong contrast.

## Technical details
- File: `src/routes/where-to-find-it.tsx`, the `<a>` className only.
- Replace `border-accent/40 bg-card hover:border-primary/40` with `border-accent bg-primary hover:bg-card hover:border-primary active:bg-card active:border-primary`; keep `rounded-2xl`, `transition duration-200`, translate/scale and motion-reduce classes. "White" uses the existing near-white `card` token (no new colour value).
- On the `<img>`: `invert transition duration-200 group-hover:invert-0 group-active:invert-0` (CSS filter only; the source image is untouched).
- External-link badge stays as is (visible on both states).
- Verify with Playwright: desktop hover screenshot, phone (375px) tap/press screenshot, link URL unchanged. Run tests, commit, no publish.
