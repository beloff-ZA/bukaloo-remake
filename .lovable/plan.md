# Where to find it: add the three in-store retailers

## What changes (only on /where-to-find-it)
- **Find a store:** the button keeps its look and size but now scrolls smoothly down to a new "Find a store near you" section. Visitors who reduce motion jump there instantly. The "Coming soon…" popup is removed.
- **New section** below the Crystal Bowtique card and above the contact line, headed "Find a store near you". It has arched storefront cards with a thin gold border and a quiet background. Each card shows the logo on a purple panel, the address underneath, and a button at the bottom that opens in a new tab:
  1. Atlas Trading Company, 104 Wale Street, Cape Town, "Visit website" (atlastradingonline.com)
  2. Big Boy Crockery, 355 Imam Haron Rd., Lansdowne, Cape Town, "Visit website" (bigboycrockery.co.za)
  3. Social Select Café, 3B Plantation Rd, Wetton, Cape Town, "Visit Instagram" (the Instagram link as supplied)
- **Layout:** one card per row below 360px wide; two cards plus a third centred at the same width from 360 to 639px; three side by side from 640px.
- **Logos:** the three supplied images are used exactly as they are (no recolouring or cropping), with transparency kept. They are sized to fit and centred.
- **Search description:** updated to say the calendar is available online and in partner stores. The title and page address stay the same.
- **Unchanged:** the heading, description, Shop online button, the Crystal Bowtique card and link, spacing above the card, and every other page.

## Technical details
- `src/routes/where-to-find-it.tsx`:
  - Remove the Popover imports and `VISIT_STORE_MESSAGE`.
  - Find a store becomes `<Button asChild size="lg" variant="outline" className="w-full px-3 sm:px-8"><a href="#in-store" onClick=…>`. The click handler calls `scrollIntoView` with `behavior` set from `matchMedia('(prefers-reduced-motion: reduce)')`.
  - Export `type Retailer = { name; logo; address; cta; url }` and `RETAILERS: Retailer[]`. Each logo is a `.asset.json` pointer.
  - The section is `<section id="in-store" className="scroll-mt-6">` with an h2.
  - The grid is a 6-column grid (`grid-cols-1 min-[360px]:grid-cols-4 sm:grid-cols-6`) whose cards span 2 columns. On 360–639px the third card starts at column 2, so it is centred at the same width.
  - Card classes: `flex flex-col rounded-t-full rounded-b-2xl border border-accent bg-card`. The logo panel is `bg-primary` with a fixed height and padding, and the image uses `object-contain`. The address uses `break-words`. The button is `mt-auto min-h-11`, with `aria-label` set to "{cta}: {name} (opens in a new tab)".
- Assets: upload each PNG with `lovable-assets create` to `src/assets/{atlas-trading-company,big-boy-crockery,social-select-cafe}.png.asset.json` and compare the uploaded bytes and hash with the originals. The Atlas file has no fully transparent pixels (minimum alpha 1), so it is used as supplied. I'll check its edges look clean on purple and report it if they don't.
- `src/routes/where-to-find-it.test.ts`: keep the URL test, drop the Coming soon test, and add tests for the 3 retailers' order, addresses, URLs and button labels.
- Verification:
  - Run the targeted vitest, then check the build log.
  - Run Playwright at 320, 360, 375, 390, 412, 768 and 1280 widths. It checks that clicking Find a store reaches `#in-store`, that there is no horizontal overflow, that button heights are at least 44px, the column layout at each width, that the third card is centred at 360–639px, that each link's target and rel are correct, and that the Crystal Bowtique card still fits on the first screen where it did before.
- Commit. The platform pushes it to GitHub. Nothing is published. I can't confirm from here which branch demo.bu-ka.co.za deploys from.
