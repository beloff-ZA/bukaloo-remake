# Bu-ka branded password-reset emails — findings & plan

## Current state (verified)

- **Who sends the email:** the platform's built-in auth recovery email, using the **default Lovable sender name and template**. No email domain is configured for this project, so with the present configuration the sender and template **cannot** be fully Bu-ka branded.
- **The redirect link:** `admin.login.tsx` calls `resetPasswordForEmail` with `redirectTo: window.location.origin + /admin/reset-password`. On the preview this produces an `id-preview--….lovable.app` link in the email — a Lovable-branded preview link the client would see.
- No custom email templates or sender exist in the project (no email scaffolding, no SMTP configured).

## What must change

1. **Set up the Bu-ka sender domain** (bu-ka.co.za — the client already owns it). This is done through the project's email setup; it needs DNS records added at the client's domain provider. No external SMTP service or credentials are required — Lovable's built-in email infrastructure handles sending once the domain is verified.
2. **Scaffold branded auth email templates** and restyle them with the Bu-ka look (plum/gold, Bu-ka logo, Bu-ka wording) so the recovery email shows a Bu-ka sender and design with zero Lovable branding.
3. **Fix the reset redirect** so the link in the email always points to the production domain (`https://bu-ka.co.za/admin/reset-password`), never a preview or lovable.app URL — regardless of where the reset was requested from.
4. **Verify end-to-end in preview:** request a reset, confirm the email shows Bu-ka sender/branding and the link opens the production reset page.

## Notes

- Until the domain's DNS records are added and verified, emails keep sending from the default Lovable sender — DNS verification is the only client-side dependency, and it's a one-time step the client (or whoever manages the bu-ka.co.za domain) completes with the exact records shown in the project settings.
- No credentials are invented and the client never needs to access Lovable — only their own DNS provider.
- If the client cannot add DNS records at all, the fallback is an external SMTP provider on a Bu-ka subdomain, but the built-in route above is simpler and recommended.
