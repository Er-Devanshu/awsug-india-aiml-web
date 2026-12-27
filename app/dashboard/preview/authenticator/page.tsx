import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShellFrame } from "@/components/member-shell/ShellFrame";
import { StaffGate } from "@/components/team/StaffGate";
import { TeamGate } from "@/components/team/TeamGate";
import { previewAllowed } from "@/lib/dashboard";
import { previewNav, SAMPLE_LATEST_AT, sampleUser } from "../sample";
import "../../../styles/member-shell.css";
import "../../../styles/member.css";

export const metadata: Metadata = { title: "Authenticator screen preview (sample)", robots: { index: false, follow: false } };
/* Read at request time, so the live build answers 404 instead of serving the sample. */
export const dynamic = "force-dynamic";

const STEPS = [
  { id: "setup", label: "Set-up" },
  { id: "scan", label: "Scan and confirm" },
  { id: "code", label: "12-hourly code" },
] as const;
type Step = (typeof STEPS)[number]["id"];

/* Local-only look at the screen admins, Community Leaders and Super admins see before /admin or /leaders open
   (?step=setup|scan|code, ?area=admin|leaders). Nothing here calls Supabase. */
export default async function PreviewAuthenticator({ searchParams }: { searchParams: Promise<{ step?: string; area?: string }> }) {
  if (!previewAllowed()) notFound();
  const sp = await searchParams;
  const step: Step = STEPS.some((s) => s.id === sp.step) ? (sp.step as Step) : "setup";
  const area = sp.area === "admin" ? "admin" : "leaders";
  const user = { ...sampleUser("admin"), role: "super_admin" as const };
  const href = (s: Step) => `/dashboard/preview/authenticator?step=${s}${area === "admin" ? "&area=admin" : ""}`;

  return (
    <ShellFrame user={user} nav={previewNav("active")} latestAnnouncementAt={SAMPLE_LATEST_AT} preview>
      <StaffGate title={area === "admin" ? "Admin area" : "Community Leader dashboard"}>
        <div className="md-banner" role="note">
          <p><strong>Preview.</strong> Buttons here do nothing.</p>
          <nav aria-label="Steps">
            <ul>
              {STEPS.map((s) => (
                <li key={s.id}><Link href={href(s.id)} aria-current={s.id === step ? "page" : undefined}>{s.label}</Link></li>
              ))}
            </ul>
          </nav>
        </div>
        <TeamGate key={step} area={area} preview={step} />
      </StaffGate>
    </ShellFrame>
  );
}
