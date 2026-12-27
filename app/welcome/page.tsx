import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { WelcomeForm } from "@/components/auth/WelcomeForm";
import { requireViewer } from "@/lib/auth";
import "../styles/welcome.css";

export const metadata: Metadata = {
  title: "Welcome · AWS User Group India AI/ML",
  robots: { index: false, follow: false },
};

/* First visit after sign-in: confirm a name, pick a username, agree to the Code of Conduct and the Privacy notice,
   and choose whether to get news and offers. Anyone who has already done this goes to the dashboard.
   The same dark stage as /login (charcoal and ember by day, navy and violet at night), still, with the heading on the
   stage and the form on a paper card. Colours and layout in welcome.css (wl-). */
export default async function WelcomePage() {
  const { profile } = await requireViewer("/welcome", { allowUnonboarded: true });
  if (profile.onboarded_at) redirect("/dashboard");
  return (
    <div className="au wl">
      <div className="wl-grid">
        <div className="wl-head">
          <h1 className="wl-title">Nice to meet you</h1>
          <p className="wl-lede">A few details before you start. You can change your name and username later in your profile.</p>
        </div>
        <div className="wl-panel">
          <WelcomeForm fullName={profile.full_name ?? ""} username={profile.username ?? ""} />
        </div>
      </div>
    </div>
  );
}
