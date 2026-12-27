/* Shown instead of /admin or /leaders until an authenticator code has been entered in the last 12 hours.
   The card inside (TeamGate) carries the title; nothing else on the page, and no member data is read. */
export function StaffGate({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="md tg-page" aria-label={title}><div className="tg-wrap">{children}</div></section>;
}
