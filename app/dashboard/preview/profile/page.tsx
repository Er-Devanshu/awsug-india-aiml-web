import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ShellFrame } from "@/components/member-shell/ShellFrame";
import { ProfileView } from "@/components/profile/ProfileView";
import { previewAllowed } from "@/lib/dashboard";
import { PreviewBanner, SampleSwitch } from "../PreviewBanner";
import { ROLE_LABEL, type Role } from "@/lib/leaders";
import { previewNav, SAMPLE_LATEST_AT, sampleUser } from "../sample";
import "../../../styles/member-shell.css";
import "../../../styles/member.css";
import "../../../styles/member-dash.css";
import "../../../styles/profile.css";

export const metadata: Metadata = { title: "Profile preview (sample data)", robots: { index: false, follow: false } };
/* Read at request time, so the live build answers 404 instead of serving sample data. */
export const dynamic = "force-dynamic";

/* Local-only look at /dashboard/profile with a sample member. Saves change this page only; nothing reaches Supabase. */
const ROLES: Role[] = ["member", "admin", "leader", "super_admin"];

export default async function PreviewProfile({ searchParams }: { searchParams: Promise<{ as?: string }> }) {
  if (!previewAllowed()) notFound();
  const as = (await searchParams).as;
  const role: Role = (ROLES as string[]).includes(as ?? "") ? (as as Role) : "member";
  return (
    <ShellFrame user={{ ...sampleUser(), role }} nav={previewNav()} latestAnnouncementAt={SAMPLE_LATEST_AT} preview>
      <div className="md mx pv-banner-only"><div className="mx-wrap"><PreviewBanner current="/dashboard/preview/profile">
        <SampleSwitch label="Sample role" current={role} items={ROLES.map((r) => ({ key: r, label: `As ${r === "admin" ? "an" : "a"} ${ROLE_LABEL[r]}`, href: r === "member" ? "/dashboard/preview/profile" : `/dashboard/preview/profile?as=${r}` }))} />
      </PreviewBanner></div></div>
      <ProfileView
        preview role={role} level={3} points={1390} loginPhoto={null}
        profile={{
          full_name: "Sample Member", username: "you_sample", email: "sample@example.com", city: "Sample city",
          occupation: "student", aws_experience: null, topics: ["Generative AI"], linkedin_url: null, avatar_url: null,
          show_on_ranking: true, promo_opt_in: false, created_at: "2026-09-14T10:00:00+05:30",
        }}
      />
    </ShellFrame>
  );
}
