import type { Metadata } from "next";
import { ProfileView } from "@/components/profile/ProfileView";
import { requireViewer } from "@/lib/auth";
import { parseDashboard } from "@/lib/dashboard";
import { completeness } from "@/lib/profile";
import "../../styles/profile.css";

export const metadata: Metadata = {
  title: "Your profile · AWS User Group India AI/ML",
  robots: { index: false, follow: false },
};

/* The profile page. Level and points come from my_dashboard; if that fails the level badge is left out and points
   show as 0 (never made up). my_login_photo tells whether the sign-in photo can be brought back. */
export default async function ProfilePage() {
  const { supabase, userId, profile: p, role } = await requireViewer("/dashboard/profile");
  const [dash, login] = await Promise.all([
    supabase.rpc("my_dashboard").then(({ data, error }) => (error ? null : parseDashboard(data)), () => null),
    supabase.rpc("my_login_photo").then(({ data, error }) => (!error && typeof data === "string" && data ? data : null), () => null),
  ]);
  return (
    <ProfileView
      profile={{
        full_name: p.full_name, username: p.username, email: p.email, city: p.city, occupation: p.occupation,
        aws_experience: p.aws_experience, topics: p.topics, linkedin_url: p.linkedin_url, avatar_url: p.avatar_url,
        show_on_ranking: p.show_on_ranking, promo_opt_in: p.promo_opt_in === true, created_at: p.created_at,
      }}
      role={role} level={dash ? dash.overall.level : null} points={dash ? dash.overall.points : 0}
      completeness={completeness(p)} loginPhoto={login} userId={userId}
    />
  );
}
