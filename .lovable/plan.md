Build the Bu-ka Dynamic QR-Code Prototype

Goal
Recreate the prototype described in the email and architecture diagram: a single QR-code experience that routes customers into one of three states (Pre-Ramadan, During Ramadan, Post-Ramadan), with the "During Ramadan" journey as the main focus.

Scope
- Replace the current placeholder with a small, clickable prototype app.
- Keep the existing Bu-ka logo, cream/purple/gold palette, and fonts.
- Add a route-based QR experience at `/ramadan` (or similar) while keeping the existing `/` page as a brand landing/contact page.
- Prototype only — hardcoded sample data, no backend, no user auth, no real QR platform integration.
- Build the three states from the architecture diagram and the email notes.

User Experience

```text
Home (/)
  ↓ CTA or direct link
QR landing (/ramadan)
  ↓ state selector (or date-based default)
  ├─ Pre-Ramadan: Info & Offers
  ├─ During Ramadan: Ramadan Journey Map
  │    ├─ Day tiles (e.g. 1–30)
  │    ├─ Day detail with extended message text + audio player
  │    │     Day 3 includes a TTS/synthesised voice clip (browser Speech Synthesis API)
  │    └─ Bu-ka Souk link (top-right shopping trolley)
  └─ Post-Ramadan: Bu-ka Homepage
```

Pages / Routes

1. `/` — Existing Bu-ka landing page
   - Keep the current card, logo, description, and contact form.
   - Add a "Preview QR experience" link to the prototype so the demo is reachable.

2. `/ramadan` — QR experience shell
   - Header with Bu-ka logo, a phase selector, and a "Bu-ka Souk" cart link.
   - Renders one of the three phase views based on the selected state or the current date.
   - URL query param `?phase=pre|during|post` lets the user share/test a specific state.

3. `/ramadan?phase=pre` — Pre-Ramadan
   - Info page with sample embedded videos (placeholder players or cards).
   - Inclusivity section: Braille overlay description and audio features.
   - Pre-Ramadan offers from participating retailers.

4. `/ramadan?phase=during` — During Ramadan (main focus)
   - Ramadan Journey Map: a grid of 30 day tiles.
   - Selecting a day opens a detail view with the extended message text and an audio player.
   - Day 3 uses the browser Speech Synthesis API for a TTS sample.
   - Shopping-trolley icon links to the Bu-ka Souk.

5. `/ramadan?phase=post` — Post-Ramadan
   - Simple landing page with a thank-you message, product highlights, stories, and offers.
   - Links back to the main Bu-ka website.

6. `/souk` (or `/ramadan/souk`) — Bu-ka Souk
   - Minimal retail ordering portal.
   - Show sample products (e.g. Ramadan calendar boxes, treats).
   - Indicate a bulk-order threshold for retail chains (e.g. "For orders over 100 units, contact us").

Technical Approach

- Use TanStack Router file-based routes: `src/routes/ramadan.tsx` and `src/routes/ramadan.souk.tsx`.
- Store phase in the URL via `search: { phase }` so the state is shareable and back-button friendly.
- Build small components:
  - `PhaseSelector` tabs for Pre / During / Post.
  - `JourneyMap` with day tiles.
  - `DayDetail` with message text and audio controls.
  - `Souk` retail product grid.
  - `AudioPlayer` using the native `<audio>` element or the Web Speech API for TTS.
- Keep data in a static `src/lib/ramadan-data.ts` module: 30 days of messages, sample products, offers.
- No database or server functions needed for the prototype.
- Respect the design system: use existing Tailwind tokens, oklch colors, Playfair Display + Inter fonts.

Out of Scope
- Real QR-code generation or QR-platform integration (Uniqode/QR Tiger).
- Backend user accounts, analytics, or scan tracking.
- Real retailer order processing or payments.
- Human voice clips — the prototype uses browser TTS only.

Open Questions
- Should the phase default to a real date calculation (e.g. based on Ramadan 2027) or default to "During" so the prototype is immediately clickable?
- Do you want the Pre-Ramadan videos to be real YouTube/Vimeo embeds, or placeholder cards?
- For the Bu-ka Souk, do you have sample product names/descriptions, or should I use generic Bu-ka confectionery items?
