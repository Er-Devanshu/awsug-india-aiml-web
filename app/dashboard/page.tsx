import type { Metadata } from "next";
import { MemberDashboard } from "@/components/dashboard/member/MemberDashboard";
import { requireViewer } from "@/lib/auth";
import { isTeam } from "@/lib/leaders";
import { parseDashboard, parseLedger, parseLevels, profileSteps, type DashEvent } from "@/lib/dashboard";
import { fetchMeetupEvents, upcoming } from "@/lib/meetup";
import { loadAnnouncements } from "@/lib/member-pages";
import { firstName } from "@/lib/profile";
import { streaksShown, visiblePages } from "@/lib/pages";
import { loadSections, openSlugs } from "@/lib/sections";
import "../styles/member.css";
import "../styles/member-dash.css";

export const metadata: Metadata = {
  title: "Your dashboard · AWS User Group India AI/ML",
  robots: { index: false, follow: false },
};

/* Member home. requireViewer sends signed-out people to /login and returns "not found" while sign-in is off.
   Every number comes from the database; if a read fails, that block is left out (never made-up numbers). */
export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ note?: string }> }) {
  const { note } = await searchParams;
  const viewer = await requireViewer("/dashboard");
  const { supabase, profile, role, userId } = viewer;

  const [, dash, ledger, levels, sections, events, visible] = await Promise.all([
    supabase.rpc("touch_last_active").then(() => null, () => null), // best effort
    supabase.rpc("my_dashboard").then(({ data, error }) => ({ raw: error ? null : (data as unknown), failed: !!error }), () => ({ raw: null, failed: true })),
    supabase.from("points_ledger").select("id, source, title, points, earned_at").eq("user_id", userId).order("earned_at", { ascending: true }).limit(2000)
      .then(({ data, error }) => (error ? [] : parseLedger(data)), () => []),
    supabase.from("levels").select("track, level, min_points").then(({ data, error }) => (error ? [] : parseLevels(data)), () => []),
    loadSections(supabase),
    fetchMeetupEvents().catch(() => null),
    visiblePages().catch(() => [] as string[]),
  ]);
  const open = openSlugs(sections);
  /* Team accounts need the authenticator app for /admin and /leaders; until one is set up, that is their one step. */
  const needsAuthenticator = isTeam(role)
    ? await supabase.auth.mfa.listFactors().then(({ data, error }) => !error && !(data?.totp ?? []).some((f) => f.status === "verified"), () => false)
    : false;
  const anns = open.includes("announcements") ? (await loadAnnouncements(supabase, 2)).items : [];
  const nextEvent = events ? upcoming(events).sort((a, b) => a.startsAt.localeCompare(b.startsAt))[0] : undefined;
  const event: DashEvent | null = nextEvent ? { title: nextEvent.title, startsAt: nextEvent.startsAt, url: nextEvent.url, online: nextEvent.online, location: nextEvent.location } : null;

  return (
    <MemberDashboard
      name={firstName(profile.full_name)} role={role} data={parseDashboard(dash.raw)} ledger={ledger} levels={levels} open={open}
      announcements={anns} event={event} steps={profileSteps(profile)} now={Date.now()}
      loadFailed={dash.failed} promoFailed={note === "promo"} needsAuthenticator={needsAuthenticator} streaks={streaksShown(visible)}
    />
  );
}
