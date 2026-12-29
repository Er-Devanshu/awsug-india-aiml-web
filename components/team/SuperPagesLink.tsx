/* One small line for a Super admin on /admin and /leaders: pages and member sections are switched only in /super.
   Admins and Community Leaders see nothing here, because they have no page controls. */
import Link from "next/link";
import type { Role } from "@/lib/leaders";

export function SuperPagesLink({ viewerRole, href = "/super" }: { viewerRole?: Role; href?: string }) {
  if (viewerRole !== "super_admin") return null;
  return <p className="ld-sub ld-super-link"><Link className="ld-link" href={href}>Switch pages in Super admin</Link></p>;
}
