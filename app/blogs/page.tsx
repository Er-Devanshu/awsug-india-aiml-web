import { notFound } from "next/navigation";
import { pageIsOpen } from "@/lib/public-pages";
import { asTopic, REAL } from "@/lib/blogs";
import { pageMeta } from "@/lib/seo";
import { BlogIndex } from "@/components/blogs/BlogIndex";

export const metadata = pageMeta("/blogs", "Blogs: AWS AI and machine learning, written by members",
  "Posts by members of AWS User Group India AI/ML about building with AI and machine learning on AWS, with the code that worked.");

/* Off (404) until the Super admin switches Blogs on. Posts come from lib/blogs.ts (REAL); empty today. */
export default async function BlogsPage({ searchParams }: { searchParams: Promise<{ topic?: string | string[] }> }) {
  const { topic } = await searchParams; // read first: the ?topic= filter makes this page render per request
  if (!(await pageIsOpen("blogs"))) notFound();
  return <BlogIndex posts={REAL} topic={asTopic(topic)} base="/blogs" />;
}
