import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/PageIntro";

export const metadata: Metadata = { title: "Page not found · AWS User Group India AI/ML" };

export default function NotFound() {
  return (
    <PageIntro title="Page not found">
      This link is broken or the page has moved. You can see our next sessions on the <Link href="/events">Events page</Link>.
    </PageIntro>
  );
}
