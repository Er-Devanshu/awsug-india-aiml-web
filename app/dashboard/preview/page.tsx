import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MemberDashboard } from "@/components/dashboard/member/MemberDashboard";
import { ShellFrame } from "@/components/member-shell/ShellFrame";
import { previewAllowed, SAMPLE_EXTRAS, SAMPLES } from "@/lib/dashboard";
import { PreviewBanner } from "./PreviewBanner";
import { asPersona, previewNav, SAMPLE_LATEST_AT, sampleUser } from "./sample";
import "../../styles/member-shell.css";
import "../../styles/member.css";
import "../../styles/member-dash.css";
import "../../styles/member-pages.css";

export const metadata: Metadata = {
  title: "Dashboard preview (sample data)",
  robots: { index: false, follow: false },
};

/* Read at request time, so the live build answers 404 (proxy.ts also blocks it there). */
export const dynamic = "force-dynamic";

/* Local-only look at the dashboard as one of the sample members (?persona=newToday|month|active|admin|leader|super|superNoApp).
   No sign-in, no Supabase. Every name and number is sample data from lib/dashboard.ts. */
export default async function DashboardPreview({ searchParams }: { searchParams: Promise<{ persona?: string }> }) {
  if (!previewAllowed()) notFound();
  const persona = asPersona((await searchParams).persona);
  const user = sampleUser(persona);
  const dp = persona === "superNoApp" || persona === "super" || persona === "leader" ? "admin" : persona; // team: same sample numbers as Admin
  const x = SAMPLE_EXTRAS[dp];

  return (
    <ShellFrame user={user} nav={previewNav(persona)} latestAnnouncementAt={persona === "newToday" ? null : SAMPLE_LATEST_AT} preview>
      <MemberDashboard
        name="Sample Member" role={user.role} data={SAMPLES[dp]} ledger={x.ledger} levels={x.levels} open={x.open}
        announcements={x.announcements} event={x.event} steps={x.steps} now={Date.parse(x.now)}
        needsAuthenticator={persona === "superNoApp"}
        banner={<PreviewBanner current="/dashboard/preview" persona={persona} />}
      />
    </ShellFrame>
  );
}
