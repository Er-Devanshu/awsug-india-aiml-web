import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { previewAllowed } from "@/lib/public-pages";
import { asTopic, SAMPLE } from "@/lib/blogs";
import { PreviewLine } from "@/components/preview/PreviewLine";
import { BlogIndex } from "@/components/blogs/BlogIndex";

export const metadata: Metadata = { title: "Blogs preview (sample content)", robots: { index: false, follow: false } };

/* Read at request time, so the live build answers 404. */
export const dynamic = "force-dynamic";

/* Local-only look at /blogs filled with the sample posts in lib/blogs.ts (SAMPLE). */
export default async function BlogsPreview({ searchParams }: { searchParams: Promise<{ topic?: string | string[] }> }) {
  if (!previewAllowed()) notFound();
  return (
    <>
      <PreviewLine />
      <BlogIndex posts={SAMPLE} topic={asTopic((await searchParams).topic)} base="/preview/blogs" />
    </>
  );
}
