import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { loginEnabled } from "@/lib/auth-config";
import { AuthMark } from "@/components/auth/AuthMark";

export const metadata: Metadata = {
  title: "Sign-in didn't work · AWS User Group India AI/ML",
  robots: { index: false, follow: false },
};

/* Shown when the sign-in hand-back from Google, LinkedIn or GitHub can't be completed. */
export default function AuthErrorPage() {
  if (!loginEnabled()) notFound();
  return (
    <div className="au">
      <div className="wrap au-narrow">
        <AuthMark unplugged />
        <h1 className="page-title">Sign-in didn&rsquo;t work</h1>
        <p className="page-lede">
          Something went wrong on the way back from the sign-in service. Nothing was saved, and it&rsquo;s usually fixed by
          trying once more. The sign-in link only works once and for a short time, so an old or reused link can cause this.
        </p>
        <div className="au-actions">
          <Link href="/login" className="btn btn-hero">Try signing in again</Link>
          <Link href="/" className="btn btn-ghost">Go to the home page</Link>
        </div>
      </div>
    </div>
  );
}
