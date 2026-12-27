/* Member sections (announcements, learnings, quizzes, challenges, blogs, ranking): one on/off switch each, with a
   plain status. Shown in /admin and on /leaders. Loads its own rows fresh (rpc member_sections, all six for staff),
   so it can be dropped into either page with no props. Styles come from leaders.css, which both pages load. */
import { createClient } from "@/lib/supabase/server";
import { loadSections } from "@/lib/sections";
import { SectionSwitchList } from "./SectionSwitchList";

export async function SectionSwitches() {
  const supabase = await createClient();
  const sections = await loadSections(supabase);
  return (
    <section className="ld-card" aria-labelledby="ad-sections-h">
      <header className="ld-head"><h2 id="ad-sections-h">Member sections</h2></header>
      <p className="ld-sub">A section shows in members&apos; menus when it&apos;s switched on and has something published.</p>
      {sections.length ? (
        <SectionSwitchList sections={sections} />
      ) : (
        <p className="ld-empty" role="alert">We couldn&apos;t load the sections just now. Please refresh to try again.</p>
      )}
    </section>
  );
}
