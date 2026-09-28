/**
 * Password-reset redirect for the future branded email flow.
 *
 * Always the production site — never window.location.origin, a preview
 * URL, or any platform domain. Reset emails are disabled until a verified
 * Bu-ka sender domain exists; do not call resetPasswordForEmail before then.
 */
export const RESET_REDIRECT_URL = "https://bu-ka.co.za/admin/reset-password";
