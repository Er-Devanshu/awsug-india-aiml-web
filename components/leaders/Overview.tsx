/* Real counts from the database for the top of the Community Leader dashboard. */
import type { Overview as Counts } from "@/lib/leaders";

export function Overview({ counts }: { counts: Counts | null }) {
  if (!counts) return <p className="ld-empty" role="alert">We couldn&apos;t load the numbers just now. Please refresh to try again.</p>;
  const items: [string, number][] = [
    ["Members", counts.members],
    ["Admins", counts.admins],
    ["Community Leaders", counts.leaders],
    ["Super admins", counts.superAdmins],
    ["Joined in the last 30 days", counts.joined30],
    ["Finished the first visit", counts.onboarded],
    ["Said yes to news emails", counts.promo],
  ];
  return (
    <section aria-labelledby="ld-overview-h">
      <h2 id="ld-overview-h" className="sr-only">Overview</h2>
      <dl className="ld-counts">
        {items.map(([label, value]) => (
          <div key={label}><dt>{label}</dt><dd>{value.toLocaleString("en-IN")}</dd></div>
        ))}
      </dl>
    </section>
  );
}
