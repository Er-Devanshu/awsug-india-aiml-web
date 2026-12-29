/* Link helpers for the Admin, Leaders and Super admin previews: keep people inside the preview and keep the chosen sample role. */
import type { TeamRole } from "./team-sample";

export const ROLE_SWITCH_LABEL: Record<TeamRole, string> = { admin: "As an Admin", leader: "As a Community Leader", super_admin: "As a Super admin" };

/** /admin?tab=x → /dashboard/preview/admin?as=role&tab=x (and the same for /leaders and /super). */
export function previewLink(role: TeamRole) {
  return (path: string) => {
    const [p, q = ""] = path.split("?");
    const base = p.replace(/^\/(admin|leaders|super)(?=\/|$)/, "/dashboard/preview/$1");
    const sp = new URLSearchParams(q);
    sp.set("as", role);
    return `${base}?${sp.toString()}`;
  };
}
