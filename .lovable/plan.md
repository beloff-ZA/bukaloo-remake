# Where to find it: consolidated content, layout and link amendments

## What changes (only on /where-to-find-it)
- **Top section:** the "WHERE TO FIND IT" label is removed. The heading stays "The Bu-ka *Souk*", with only "Souk" in italics. The description becomes: "Our *Souk* is where you'll find our Children's Ramadan Calendar. Order online - for delivery or collection; or pick one up at selected stores." Only "Souk" is in italics. The gaps between heading, description and buttons get smaller.
- **Buttons:** "Shop online" and "Find a store" (renamed from "Visit a store") sit side by side in two equal columns. Together they span exactly the width of the Crystal Bowtique logo card, on phones too. "Shop online" now opens the Crystal Bowtique product page in a new tab instead of scrolling down. "Find a store" keeps its "Coming soon…" popup.
- **Product link:** both "Shop online" and the logo card open
  `https://crystalbowtique.co.za/products/bu-ka-children-s-ramadan-calendar?utm_source=bu-ka.co.za&utm_medium=product-links&utm_content=web`
- **Online section:** the "ONLINE" label, the "Shop from home" heading and its line are removed. In their place is one centred line, "Order from our friends at Crystal Bowtique ... ", with the logo card just below it. The small gold divider stays, with much less space around it.
- **Spacing:** the page is tighter on phones (above the heading, around the divider, and above the contact line and "Back to home"), and still balanced on desktop. The goal is that the whole logo card is visible without scrolling on typical phones.
- **Unchanged:** the logo image and its look (purple and gold, white logo turning black on hover or tap), colours, menu, top strip, page title and description, and every other page.

## Technical details
- `src/routes/where-to-find-it.tsx`:
  - Set `CRYSTAL_BOWTIQUE_URL` to the tracked URL and delete `scrollToShop()`.
  - Hero: change `pt-10 sm:pt-16` to roughly `pt-6 sm:pt-12`, and use `<em>` for "Souk" in the h1 and the description, with `mt-3`/`mt-4` and `mt-6` above the buttons.
  - Button row: `mx-auto grid w-full max-w-xl grid-cols-2 gap-3`. Each Button gets `w-full px-3 sm:px-8`. "Shop online" uses `<Button asChild size="lg"><a href={CRYSTAL_BOWTIQUE_URL} target="_blank" rel="noopener noreferrer">`. The Popover trigger Button also gets `w-full`.
  - Divider: margins go from `mt-16` to about `my-6 sm:my-10`. The section keeps `id="shop-from-home"`, its padding drops from `pt-16` to 0, and it holds one `<p>` with the card at `mt-4`. The card's classes stay unchanged; `max-w-xl` already matches the button row.
  - The footer block's spacing goes from `mt-16` to about `mt-10 sm:mt-16`.
- `src/routes/where-to-find-it.test.ts`: the test expects the tracked URL; the "Coming soon…" test is unchanged.
- Verification: run `bunx vitest run src/routes/where-to-find-it.test.ts`, then a build log check. Playwright at 1280, 360×640, 375×667, 390×844 and 412×915 will check:
  - both links use the same href, target and rel
  - the popup opens and shows "Coming soon…"
  - the buttons' left and right edges match the card's within 1px
  - both elements have the same computed background
  - there is no horizontal overflow
  - whether the card's bottom edge is within the first screen
- If 360×640 can't show the full card without shrinking text, I'll report it instead of forcing it, as the brief allows. Nothing is published.
