# Where to find it: phone numbers, prototype card design and Service Stations

## What changes (only the "Find a store near you" section on /where-to-find-it)
- **Phone numbers:** under each address, "Phone: **+27 …**" in bold, underlined and tappable:
  - Atlas Trading Company: +27 21 423 4361
  - Big Boy Crockery: +27 21 696 8445
  - Social Select Café: +27 67 827 8768
- **Card design (prototype look):** the section gets a light cream background (#F8F5EC). Cards use #FFFDF7 with a thin gold border (#B8955A), a broad gently curved arch top and slightly rounded bottom corners. Each card shows, in order: the name in the display serif (#273226), the logo centred, the address (#5B4A3A), the phone number, and a full-width pill button (#572E50 with #FDE7F6 text) at the bottom. The large purple logo panels are removed. Logos are shown unchanged. Big Boy Crockery gets a small neutral dark backing just behind its logo so the white lettering stays visible.
- **Fourth card, "Service Stations":** a gold-bordered arch card with a plum fuel-pump icon sized like the logos, and a "See List" button. No address or extra text.
- **Layout:** 2 × 2 on phones, 2 columns at medium widths, 4 equal columns on wide desktop, and 1 column only below 340px. Cards share heights with buttons aligned at the bottom.
- **Service Stations list:** "See List" opens a bottom sheet on phones and a centred popup on desktop. The page behind it dims. The sheet has a cream background, rounded top corners, a small handle, a fuel icon beside the "Service Stations" heading and a clear close button. It holds one gold-bordered card: small gold "SHELL" label, "Campground Motors" in serif, "55 Campground Rd., Rondebosch", and a tappable +27 21 685 4030. It scrolls if more stations are added later. Escape closes it, focus returns to the button and the page behind can't scroll.
- **Unchanged:** the heading, description, Shop online and Find a store buttons, the Crystal Bowtique card, navigation, metadata, global colours and every other page.

## Technical details
- `src/routes/where-to-find-it.tsx`:
  - `Retailer` gains `phone` and `tel`. `export type ServiceStation = { brand; name; address; phone; tel }` and `SERVICE_STATIONS` are added after `RETAILERS`.
  - The colours are local Tailwind arbitrary values on this section only.
  - The arch uses `rounded-t-[50%_…]` with an elliptical radius, so it doesn't make a full semicircle.
  - Grid: `grid-cols-1 min-[340px]:grid-cols-2 lg:grid-cols-4`. The centring rule for the third card is removed.
  - Logo area: fixed height, `object-contain`, no filters. Big Boy's backing comes from a `logoBacking?: "dark"` flag.
  - The modal reuses the existing `ui/drawer` on mobile and `ui/dialog` on desktop, chosen with the existing `use-mobile` hook. No new dependencies.
- `src/routes/where-to-find-it.test.ts`: tests for the unchanged Crystal Bowtique URL, the 3 retailers with phone numbers and the `tel:+27…` format, and exactly one station (Campground Motors) with its fields.
- Verification:
  - Targeted vitest and the build log.
  - Playwright at 360, 375, 390, 412 and 1280. It checks card order, that each phone number sits right below its address, the `tel:` and external hrefs, that the modal opens and closes (button and Escape) with only Campground Motors, the 2 × 2 and 4-column layouts, no plum logo panels and no horizontal overflow.
- Commit. The platform pushes it to GitHub. Nothing is published.

## Note
The brief mentions an attached client screenshot, but none came with this message. I'm working from the brief's written description and the prototype.
