# Where to find it: phone icons, stock notice and Service Stations icon

## What changes (only the "Find a store near you" section)
- **Phone icon:** on the Atlas Trading Company, Big Boy Crockery and Social Select Café cards, the "Phone: +27 …" line is replaced by an outlined telephone icon, centred under the address, in the plum button colour (#572E50), about 24px, with a tap area of at least 44 × 44px. Tapping it still calls the same number. Hovering shows a tooltip and screen readers hear "Call {store name} on {number}". The number no longer shows as text on the cards.
- **Service Stations list:** keeps the visible phone number for Campground Motors.
- **Stock notice:** directly under the four-card grid, centred, in the section's body text colour (#5B4A3A), small and understated: "Stock Levels vary by store. It may help to call ahead before you visit."
- **Service Stations card:** the fuel pump icon is centred vertically and horizontally in the space between the heading and the "See List" button. The heading stays at the top and the button stays aligned with the other cards' buttons.
- **Unchanged:** the four-card layout, addresses, numbers, links, logos, colours, the Service Stations popup, the Crystal Bowtique section and every other page.

## Technical details
- `src/routes/where-to-find-it.tsx`:
  - Import `Phone` from lucide-react. In the retailer cards, replace the phone `<p>` with `<a href={r.tel} aria-label={`Call ${r.name} on ${r.phone}`} title={…} className="mb-3 mt-1 inline-flex h-11 w-11 items-center justify-center rounded-full text-[#572E50] focus-visible:ring-2 …"><Phone className="h-6 w-6" strokeWidth={1.75} aria-hidden /></a>`.
  - The Service Stations card's icon wrapper changes from a fixed height to `flex-1 min-h-20 sm:min-h-24 flex items-center justify-center my-3`, so it fills the space above the `mt-auto` button.
  - Add `export const STOCK_NOTICE` and render `<p className="mt-6 text-sm text-[#5B4A3A]">` after the `<ul>`.
  - `StationList` stays the same.
- `src/routes/where-to-find-it.test.ts`: add an assertion that `STOCK_NOTICE` matches the exact text. The existing phone and tel tests stay.
- Verification:
  - Run the targeted vitest and check the build log.
  - Run Playwright at 360, 390 and 1280. It checks that each card has one `tel:` icon link at least 44px with the right label and no visible number, that the notice sits below the grid, that the fuel icon is centred between the heading and the button within 2px, that the buttons are aligned, that the modal still shows the number, and that there is no horizontal overflow.
- Commit. The platform pushes it to GitHub. Nothing is published.
