# Update Crystal Bowtique link to the confirmed product page

## What changes
- The Crystal Bowtique logo button on the Where to find it page will open the confirmed product page: https://crystalbowtique.co.za/products/bu-ka-children-s-ramadan-calendar
- Nothing else on the button or page changes (styling, logo, colours, hover/tap, animation, accessibility, new tab, mobile layout, content).

## Technical details
- `src/routes/where-to-find-it.tsx`: delete the placeholder comment on line 8; set `CRYSTAL_BOWTIQUE_URL` (line 9) to the new URL.
- `src/routes/where-to-find-it.test.ts`: rename the test to "links Crystal Bowtique to the Bu-ka children's Ramadan calendar product page" and assert the new URL.
- Run `bunx vitest run src/routes/where-to-find-it.test.ts`, commit. No publish.
