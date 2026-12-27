/* The /login screen, from plain props (the page does the checks): a stage of lights, one per member
   (LoginStage, MemberLights), and the sign-in card, which works from the first moment and never waits for motion. */
import Link from "next/link";
import { EmailSignIn } from "./EmailSignIn";
import { LoginButtons } from "./LoginButtons";
import { LoginStage } from "./LoginStage";
import type { ProviderState } from "@/lib/providers";

type Props = { next: string; error: string | null; providers: ProviderState; members: number; signOut?: boolean };

export function LoginView({ next, error, providers, members, signOut = false }: Props) {
  const noneOpen = !providers.google && !providers.linkedin_oidc && !providers.github && !providers.email;
  return (
    <div className="au lf">
      <LoginStage count={members} />
      <section className="lf-card" aria-labelledby="lf-card-h">
        <h2 id="lf-card-h" className="lf-card-h">Come on in</h2>
        <p className="lf-card-sub">New here or coming back, just pick one.</p>
        {error && <p className="au-error" role="alert">{error}</p>}
        {signOut && (
          <form action="/auth/signout" method="post" className="lf-signout">
            <button type="submit" className="lf-signout-btn">Sign out and start again</button>
          </form>
        )}
        {noneOpen && <p className="au-note" role="status">Member sign-in opens soon. Thanks for your patience.</p>}
        <LoginButtons next={next} providers={providers} />
        <EmailSignIn next={next} open={providers.email} />
        <p className="lf-fine">
          We never see your password. Read our <Link href="/privacy">Privacy notice</Link> and <Link href="/code-of-conduct">Code of Conduct</Link>.
        </p>
      </section>
    </div>
  );
}
