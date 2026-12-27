/* The /login screen, from plain props (the page does the checks): a headline and one line, the scene
   (components/auth/LoginScene.tsx: a laptop with our logo whose screen walks through the six focus areas), and the
   sign-in card, which is usable from the first moment and never waits for motion. */
import Link from "next/link";
import { EmailSignIn } from "./EmailSignIn";
import { LoginButtons } from "./LoginButtons";
import { LoginScene } from "./LoginScene";
import type { ProviderState } from "@/lib/providers";

export function LoginView({ next, error, providers }: { next: string; error: string | null; providers: ProviderState }) {
  const noneOpen = !providers.google && !providers.linkedin_oidc && !providers.github && !providers.email;
  return (
    <div className="au lg">
      <svg className="lg-contour lg-contour-a" viewBox="0 0 400 300" aria-hidden="true" focusable="false">
        {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${40 + i * 18} 0C${120 + i * 14} ${90 + i * 8} ${260 - i * 6} ${70 + i * 16} 400 ${150 + i * 18}`} />)}
      </svg>
      <svg className="lg-contour lg-contour-b" viewBox="0 0 400 300" aria-hidden="true" focusable="false">
        {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M0 ${120 + i * 20}C${110 + i * 10} ${90 + i * 14} ${230 - i * 8} ${220 + i * 6} 400 ${180 + i * 22}`} />)}
      </svg>
      <div className="wrap lg-grid">
        <div className="lg-head">
          <h1 className="lg-title">
            <span className="lg-word" style={{ "--w": 0 } as React.CSSProperties}>Learn.</span>{" "}
            <span className="lg-word" style={{ "--w": 1 } as React.CSSProperties}>Build.</span>{" "}
            <span className="lg-word lg-word-hi" style={{ "--w": 2 } as React.CSSProperties}>Together.
              <svg className="lg-underline" viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M4 14C70 6 170 4 296 10" pathLength={100} /></svg>
            </span>
          </h1>
          <p className="lg-lede">The community where we learn AI and machine learning on AWS.</p>
        </div>
        <LoginScene />
        <section className="lg-card" aria-labelledby="lg-card-h">
          <h2 id="lg-card-h" className="lg-card-h">Come on in</h2>
          <p className="lg-card-sub">New here or coming back, just pick one.</p>
          {error && <p className="au-error" role="alert">{error}</p>}
          {noneOpen && <p className="au-note" role="status">Member sign-in opens soon. Thanks for your patience.</p>}
          <LoginButtons next={next} providers={providers} />
          <EmailSignIn next={next} open={providers.email} />
          <p className="lg-fine">
            We never see your password. Read our <Link href="/privacy">Privacy notice</Link> and <Link href="/code-of-conduct">Code of Conduct</Link>.
          </p>
        </section>
      </div>
      <p className="sr-only" aria-live="polite" id="lg-motion-note">The picture on this page changes by itself. Press Escape to stop it.</p>
    </div>
  );
}
