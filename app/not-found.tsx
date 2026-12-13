import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";

export const metadata: Metadata = { title: "Page not found · AWS User Group India AI/ML" };

export default function NotFound() {
  return (
    <PageIntro title="Page not found">
      This link is broken or the page has moved. Our next sessions are on the Events page, and everything else is one click from home.
    </PageIntro>
  );
}
