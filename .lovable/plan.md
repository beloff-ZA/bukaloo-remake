# Recreate bu-ka.co.za (1:1 placeholder)

A single-page recreation of the existing placeholder site: centered white card on a cream background with soft purple/peach gradient blobs, the Bu-ka oval logo (rebuilt as SVG), and a purple email link below it.

## Scope

- One page only (`/`), no navigation, no other routes.
- Logo recreated in SVG (purple ellipse, gold border, italic serif "Bu-ka" wordmark in gold).
- Email link: `info@bu-ka.co.za` → `mailto:` in small uppercase tracked purple text.
- Background: cream base (`#f5efe4`-ish) with two large blurred gradient blobs — warm peach top-left, soft purple bottom-right.
- Card: white, large rounded corners, subtle shadow, centered in viewport.
- SEO meta: title "Bu-ka", description with the email contact.

## Technical details

- Replace `src/routes/index.tsx` placeholder with the real page; set `head()` meta on the route.
- Update `src/styles.css` tokens to the cream/purple/gold palette in `oklch` (background, foreground, primary = deep purple, accent = gold). All component colors via semantic tokens.
- Load a serif italic display font (Playfair Display Italic, weight 700) via Google Fonts `<link>` in `__root.tsx` for the logo wordmark; body uses a clean sans (system or Inter).
- Build the logo as an inline SVG component (`src/components/BukaLogo.tsx`): ellipse fill = purple, stroke = gold, `<text>` with the serif italic font, slight inner gold ring for the embossed look.
- Background blobs implemented as two absolutely-positioned divs with radial gradients + heavy blur, behind the card.
- No animation, no extra sections — keep it exactly as the source.

## File changes

```text
src/styles.css                 update color tokens (cream bg, purple primary, gold accent)
src/routes/__root.tsx          add Google Fonts link + updated default meta
src/routes/index.tsx           replace placeholder with the card layout
src/components/BukaLogo.tsx    new SVG logo component
```

No new dependencies, no backend, no Lovable Cloud needed.
