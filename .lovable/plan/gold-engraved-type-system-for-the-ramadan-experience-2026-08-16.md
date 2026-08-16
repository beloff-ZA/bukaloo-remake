# Gold-Engraved Type System for the Ramadan Experience

Goal: make the headline typography read like polished gold engraving on a dark surface — luxurious but modern — so the experience feels brand-ready rather than templated.

## Visual direction

- **Engraved gold text**: replace the current flat gold gradient with a multi-stop metallic gradient (deep bronze -> champagne -> bright highlight -> bronze) plus a fine bevel: a 1px dark inner edge above and a soft warm glow below, so letters look struck into the surface.
- **Two gold treatments**:
  - `text-gold-engraved` — for large display headings (phase title, day title, Arabic verse). Metallic gradient + bevel + slow highlight sweep on load.
  - `text-gold-etched` — for small caps labels ("Bu-ka Ramadan", "The nights", section eyebrows): solid champagne gold, wide tracking, faint dark emboss, no gradient (stays legible at small size).
- **Modern typeface**: add a contemporary display face for headings (Cormorant Garamond is too classic here — use a high-contrast modern sans/serif hybrid such as **Fraunces** or **Instrument Serif**) alongside the existing Inter body and Amiri Arabic, loaded via the root `<link>`. Headings get tight tracking and large optical scale.
- **Engraved rules and frames**: hairline gold rules rendered as gradients that fade at both ends, and a subtle inner-shadow line on card edges so panels read as inlaid metal instead of generic bordered boxes.
- **Restraint**: gold only on headings, verse text, small caps labels and rules. Body copy stays warm off-white / ink for readability and contrast.

## Where it applies

- Ramadan hero: phase title in engraved gold, "Bu-ka Ramadan" eyebrow etched, Arabic praise verse in engraved gold, the vertical accent rule becomes a fading gold hairline.
- Journey rail header ("The nights" / night counter) in etched small caps with a gold hairline underline.
- Day detail spread: day title and "Today's reading" heading engraved; verse cards get inlaid gold hairline frames; Arabic verses in engraved gold.
- Post-Ramadan panel and Ramadan header get the same heading and label treatment for consistency.
- Home page logo card headings pick up the etched label style so both pages share one identity.

## Technical notes

- All new values go into `src/styles.css`: `--gradient-gold-engraved`, `--gold-highlight`, `--gold-shadow`, `--shadow-engrave`, plus `@utility text-gold-engraved`, `@utility text-gold-etched`, `@utility rule-gold`, `@utility surface-inlay`. No hardcoded colors in components; oklch only.
- Highlight sweep implemented with an animated `background-position` on the gradient, respecting `prefers-reduced-motion`.
- Display font added to the existing Google Fonts `<link>` in `src/routes/__root.tsx` and registered as `--font-display` in `@theme`.
- Components updated to swap `text-gold-gradient` for the new utilities: `src/routes/ramadan.tsx`, `src/components/DayDetail.tsx`, `src/components/JourneyMap.tsx`, `src/components/PostRamadan.tsx`, `src/components/RamadanHeader.tsx`.
- Contrast checked against both the night gradient and the cream card background.
