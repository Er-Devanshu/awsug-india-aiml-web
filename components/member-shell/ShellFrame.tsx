/* The member area's frame with plain props: desktop sidebar, phone bottom bar, and the page inside. Server-safe
   (no hooks), so the real layout (MemberShell) and the sample preview pages both render it. With `preview`, links
   point to the /dashboard/preview twins, team links are shown but unavailable, and Sign out does nothing. */
import { BottomBar } from "./BottomBar";
import { Sidebar } from "./Sidebar";
import { SIDEBAR_SCRIPT, type ShellNav, type ShellUser } from "./nav";

export type ShellFrameProps = {
  user: ShellUser;
  nav: ShellNav;
  latestAnnouncementAt: string | null;
  children: React.ReactNode;
  preview?: boolean;
};

export function ShellFrame({ user, nav, latestAnnouncementAt, children, preview = false }: ShellFrameProps) {
  return (
    <div className="ms-frame">
      {/* Before paint: the saved collapsed sidebar, so the page never jumps sideways. */}
      <script dangerouslySetInnerHTML={{ __html: SIDEBAR_SCRIPT }} />
      <Sidebar user={user} nav={nav} latestAnnouncementAt={latestAnnouncementAt} preview={preview} />
      <div className="ms-main">{children}</div>
      <BottomBar user={user} nav={nav} latestAnnouncementAt={latestAnnouncementAt} preview={preview} />
    </div>
  );
}
