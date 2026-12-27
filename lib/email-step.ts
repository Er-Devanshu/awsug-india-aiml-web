/* Words for the email sign-in step (components/auth/EmailSignIn.tsx). The email may hold a 6-digit code, a link,
   or both, depending on the Supabase email template, so the text covers either. */

/** Shown after sending: lead + <the address> + after. */
export function emailSentText(): { lead: string; after: string; spam: string } {
  return {
    lead: "We sent a sign-in email to",
    after: ". Type the 6-digit code, or open the link in this same browser.",
    spam: "Nothing after a minute? Look in spam.",
  };
}

/** The resend button's label, with the countdown while it waits. */
export function resendLabel(wait: number): string {
  return wait > 0 ? `Send a new code in ${wait} s` : "Send a new code";
}
