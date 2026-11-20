# Bu-ka Rebuild — Roadmap

## Done
- QR auto-routing to current Ramadan day (server-driven, configurable start date)
- Subtitle "30 Days of Reflection"; removed "BU-KA RAMADAN" label
- YouTube clip demo: per-day admin links, IFrame player, Play Again / Continue / Share (YouTube link only), demo mode gated to staff
- Day 1 + Day 2 confirmed clips set; Days 3–30 pending
- Schedule reset to pre-start (actual_start_date cleared); admin moon-sighting control
- Interim password-reset fix: default reset email disabled, neutral Bu-ka message on sign-in page, reset redirect pinned to https://bu-ka.co.za/admin/reset-password

- Public Day 1 meeting demo at /ramadan/demo (?day=1&demo=1 redirects); YouTube player reset-on-day-change + load timeout/retry fixed
- Public Day 1 demo now opens only the full-viewport clip with explicit fullscreen and sound controls; no journey or other day content appears
- Public demo attempts immediate playback with sound; browsers blocking audible autoplay show Play, with no muted fallback
- Day 1 demo shows the supplied original portrait end card indefinitely after playback, with three visible choices below: Continue Ramadan Journey (public Day 1-only map), Play Again, and direct-link Share

## Open
- [ ] Branded Bu-ka password-reset emails — blocked on verified bu-ka.co.za sender domain (DNS records at client's provider), then scaffold branded templates and re-enable reset using RESET_REDIRECT_URL
- [ ] Days 3–30 clip links — waiting on client
- [ ] Download/Save content & format — awaiting client agreement
- [ ] Possible extra "Ramadan Begins" day — awaiting Trevor/Shireen decision
- [ ] 3 pre-existing security linter findings (SECURITY DEFINER functions) — not yet addressed
- [ ] Kids QR: /ramadan/kids 302 → /ramadan/souk (candidate only; publish after separate verification)
