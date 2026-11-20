# Kids QR redirect: /ramadan/kids -> /ramadan/souk

## Key finding: production is already the Nov 11 version, not Nov 7

The brief assumes production still runs the Nov 7 release (6abe942) and that d6d9617 is unpublished. That is not true:

- Publish status: last published 2026-11-11 18:23:16 UTC, and **no unpublished changes**.
- d6d9617 (sunset reveal) was saved at 18:21:30 UTC, before that publish.
- Read-only check of the live https://bu-ka.co.za/ramadan/souk files: they contain the new Short `a5FywNpePwc`, `cc_load_policy`, `gradient-souk-sunset` and `blurredBackdrop`. None of these are in 6abe942.
- Live check: `http://www.bu-ka.co.za/ramadan/kids` returns 302 to `https://bu-ka.co.za/ramadan/kids`, which returns **404**. This matches the report.

So the current saved project (d6d9617) is the same as production. Adding only the redirect on top of it, then publishing, changes nothing else on the live site. You don't need to rebuild from 6abe942. Doing that would actually **remove** live features (new video, captions request, sunset reveal).

## Capabilities and blockers

| Need | Possible here? |
|---|---|
| Check what is live (publish status, live files) | Yes. Done above, read-only |
| Branch from an older commit (e.g. 6abe942) and publish it | **No.** Drafts always start from the main project's latest saved version. Publishing always ships the main project. I'm not allowed to run git checkout, reset or revert |
| Draft to stage the change apart from main | Yes, but a draft is previewed, accepted into main, then main is published. With main already equal to production, this adds steps but no extra isolation |
| Host-level redirect rule (outside the code) | No such setting is available. The redirect is done in the app, as a route |
| Publish | Yes, but only when you approve it in a later turn |
| Restore an older version | Only by the owner, through the project's version history. Not needed here |

## Release steps (after approval)

1. Record HEAD SHA and confirm again that publish status shows no unpublished changes. If it shows unpublished changes, stop and report back.
2. Add one new server route, `/ramadan/kids`, that answers GET with a redirect to `https://bu-ka.co.za/ramadan/souk`. No other files change, apart from the route list that regenerates automatically.
3. Add a small test: `/ramadan/kids` redirects to `/ramadan/souk` and the status is pinned.
4. Run the tests and type check, and confirm the build passes.
5. Preview checks: `/ramadan/kids` lands on `/ramadan/souk`; Souk, demo, `/ramadan`, home and `/q/ramadan` behave as before. `git diff` shows only the new route, test and regenerated list.
6. Stop and report the SHA. Publish only after your explicit go-ahead.
7. After publish, live read-only checks: `http://www.bu-ka.co.za/ramadan/kids`, `https://www.bu-ka.co.za/ramadan/kids` and `https://bu-ka.co.za/ramadan/kids` all end on `/ramadan/souk` with status 200. The Souk files stay unchanged apart from the new route.

## Technical details

- New file `src/routes/ramadan_.kids.ts`. It's a server-only route (no page) that returns a redirect to `/ramadan/souk`. Query strings are kept, so QR tracking parameters still come through.
- Redirect status: 302 by default, so the target can still change later without browsers caching it permanently. Say if you want 301 instead.
- Exact path only: `/ramadan/kids/anything` is not covered, and stays a 404.
- Rollback: delete that one file and publish again.
