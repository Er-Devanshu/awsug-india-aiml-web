import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { previewAllowed } from "@/lib/public-pages";
import { visiblePages } from "@/lib/pages";
import { leaders } from "@/lib/site";
import { PreviewLine } from "@/components/preview/PreviewLine";
import { TeamShowcase } from "@/components/about/team-f/TeamShowcase";

export const metadata: Metadata = { title: "Team, version F (showcase) preview", robots: { index: false, follow: false } };

/* Read at request time, so the live build answers 404. */
export const dynamic = "force-dynamic";

/* Local-only look at the About team section in the style of the owner's reference picture (components/about/team-f). */
export default async function TeamFPreview() {
  if (!previewAllowed()) notFound();
  const visible = await visiblePages();
  return (
    <>
      <PreviewLine />
      <div className="av tf-page">
        <div className="wrap">
          <TeamShowcase people={leaders} links={visible.includes("contact")} />
        </div>
      </div>
    </>
  );
}
