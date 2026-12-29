import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageIsOpen } from "@/lib/public-pages";
import { findPost, REAL } from "@/lib/blogs";
import { pageMeta } from "@/lib/seo";
import { ArticleView } from "@/components/blogs/ArticleView";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = findPost(REAL, (await params).slug);
  if (!post || !(await pageIsOpen("blogs"))) return {};
  return pageMeta(`/blogs/${post.slug}`, post.title, post.summary);
}

/* One post. 404 while Blogs is switched off, or when no post has this address. */
export default async function BlogPostPage({ params }: Props) {
  if (!(await pageIsOpen("blogs"))) notFound();
  const post = findPost(REAL, (await params).slug);
  if (!post) notFound();
  return <ArticleView post={post} posts={REAL} base="/blogs" />;
}
