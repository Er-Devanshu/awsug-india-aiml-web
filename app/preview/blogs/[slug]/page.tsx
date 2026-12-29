import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { previewAllowed } from "@/lib/public-pages";
import { findPost, SAMPLE } from "@/lib/blogs";
import { PreviewLine } from "@/components/preview/PreviewLine";
import { ArticleView } from "@/components/blogs/ArticleView";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = findPost(SAMPLE, (await params).slug);
  return { title: `${post?.title ?? "Blog post"} (sample content)`, robots: { index: false, follow: false } };
}

/* Local-only look at one sample post. */
export default async function BlogPostPreview({ params }: Props) {
  if (!previewAllowed()) notFound();
  const post = findPost(SAMPLE, (await params).slug);
  if (!post) notFound();
  return (
    <>
      <PreviewLine />
      <ArticleView post={post} posts={SAMPLE} base="/preview/blogs" />
    </>
  );
}
