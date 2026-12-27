import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { WelcomeForm } from "@/components/auth/WelcomeForm";
import { requireViewer } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Welcome · AWS User Group India AI/ML",
  robots: { index: false, follow: false },
};

/* First visit after sign-in: confirm a name, pick a username, answer the age question and agree to the rules.
   Anyone who has already done this goes to the dashboard. */
export default async function WelcomePage() {
  const { profile } = await requireViewer("/welcome", { allowUnonboarded: true });
  if (profile.onboarded_at) redirect("/dashboard");
  return (
    <div className="au">
      <div className="wrap au-narrow">
        <h1 className="page-title">Nice to meet you</h1>
        <p className="page-lede">Just a few details before you start. You can change your name and username later from your profile.</p>
        <WelcomeForm fullName={profile.full_name ?? ""} username={profile.username ?? ""} />
      </div>
    </div>
  );
}
