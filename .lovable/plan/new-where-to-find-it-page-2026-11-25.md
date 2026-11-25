# New "Where to Find It" page

## What changes
- **Menu:** add a "Where to Find It" link next to "How it works" in the homepage header, with the same style. On phones, the two links sit side by side and must not overflow.
- **New page `/where-to-find-it`:** uses the homepage's cream, purple and gold look, with the same top strip, logo header and menu, and the same fonts and spacing.
  - **Where to Find It:** a short introduction and two buttons:
    - **Shop online:** scrolls smoothly to the "Shop from home" section below.
    - **Visit a store:** opens a small tooltip that reads exactly "Available December 2026". It works by tap or click, closes on an outside tap or Escape, and works with the keyboard. It doesn't go to another page, and no store names, maps or placeholders are shown.
  - **Shop from home:** one heading, at most one line of supporting text, and the Crystal Bowtique logo as the only clickable link. The logo opens `https://crystalbowtique.co.za/collections/ramadaan` in a new tab. It has a small external-link icon that is always visible, a gentle lift on hover, a pressed effect on tap and a visible keyboard focus ring. Motion turns off for visitors who reduce motion. The alt text, link name and hover text are all "Shop the Bu-ka Ramadan Calendar at Crystal Bowtique", announced once. The retailer name, website and phone number aren't repeated as text.
- **Wording (from your prototype):** small label "Where to find it", heading "The Bu-ka Souk", and the line "Every store in our Souk stocks the Bu-ka Ramadan Calendar. Order online, or pick one up from a retail partner near you." Then "Online" / "Shop from home" with "Our online partner. Order the calendar from their web store." The page ends with "Questions? info@bu-ka.co.za" and a "Back to home" link. The prototype's store cards (Bo-Kaap, Athlone and others), its "Find a store" link and the extra "Ramadan 2027" menu item are left out, as the brief requires.
- **Unchanged:** the Souk video page, the meeting demo, the kids redirect, the WhatsApp ending and the rest of the homepage.

## Logo
The uploaded logo has a white background, which I'll remove with a fixed image edit, not AI. The edit turns near-white pixels into transparency, so the black lettering, heart, tagline, web address and phone number keep their original pixels and proportions. The white areas between the heart's lines become see-through, which is the intended look on cream. If the result has visible edge halos, I'll keep the original image and report it. This is a partner logo, so the site's tab icon stays the same.

## Technical details
- New route `src/routes/where-to-find-it.tsx` with its own `head()` metadata. The URL lives in an exported constant, `CRYSTAL_BOWTIQUE_URL`, at the top of that file.
- The tooltip uses the existing shadcn Popover, which handles outside clicks, Escape and focus.
- The scroll uses `scrollIntoView` with `scroll-margin-top` to clear the header. Without the reduced-motion preference it scrolls smoothly; with it, it jumps instantly.
- The logo is processed with ImageMagick (white to alpha, with a fuzz tolerance) into a temporary PNG, then uploaded as a `lovable-assets` pointer.
- The only change to `src/routes/index.tsx` is the one extra nav link. `routeTree.gen.ts` regenerates automatically.
- A small test checks the exact URL constant and the tooltip text.
- Checks: tests, type check, build, and Playwright at desktop and 375px (scroll, tooltip open and close, link target and rel, no horizontal overflow). After that I'll review the diff. Nothing is published.
