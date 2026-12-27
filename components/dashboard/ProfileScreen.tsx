/* /dashboard/profile: details, photo, rankings, authenticator app and account deletion. Takes plain props. */
import Link from "next/link";
import type { Role } from "@/lib/leaders";
import { Authenticator } from "./Authenticator";
import { DeleteAccount } from "./DeleteAccount";
import { DetailsForm, type DetailsValues } from "./DetailsForm";
import { PhotoSection } from "./PhotoSection";
import { RankingSwitch } from "./RankingSwitch";
import { PromoSwitch } from "./PromoSwitch";

export type ProfileScreenProps = DetailsValues & {
  avatar_url: string | null; show_on_ranking: boolean; promo_opt_in: boolean; role: Role;
};

export function ProfileScreen(p: ProfileScreenProps) {
  return (
    <section className="db">
      <div className="wrap db-wrap db-narrow">
        <p className="db-back"><Link href="/dashboard">Back to your dashboard</Link></p>
        <h1 className="page-title db-title">Your profile</h1>
        <p className="page-lede">Change your details, choose what others see, and keep your account safe.</p>
        <div className="db-stack">
          <DetailsForm values={p} />
          <PhotoSection avatarUrl={p.avatar_url} fullName={p.full_name} />
          <RankingSwitch show={p.show_on_ranking} />
          <PromoSwitch on={p.promo_opt_in} />
          <Authenticator needsIt={p.role !== "member"} />
          <DeleteAccount username={p.username} />
        </div>
      </div>
    </section>
  );
}
