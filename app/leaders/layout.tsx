/* Wraps every /leaders page in the member shell (sidebar on desktop, bottom bar on phones). With sign-in off, or for
   anyone not signed in, it renders the page alone: the page and the proxy answer "not found" or redirect. */
import { MemberShell } from "@/components/member-shell/MemberShell";
import "../styles/member-shell.css";

export default function LeadersLayout({ children }: { children: React.ReactNode }) {
  return <MemberShell>{children}</MemberShell>;
}
