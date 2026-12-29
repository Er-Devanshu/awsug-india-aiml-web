import { formatDate, readingMinutes, type Post } from "@/lib/blogs";

/** "sample_writer_1 · 18 December 2026 · 4 min read", optionally with the topic. Each dot stays with the item after it. */
export function PostMeta({ post, topic = false, className = "bl-meta" }: { post: Post; topic?: boolean; className?: string }) {
  return (
    <p className={className}>
      <span className="bl-meta-i bl-meta-by"><span className="sr-only">By </span>{post.author}</span>
      <span className="bl-meta-i"><span aria-hidden="true" className="bl-dot">·</span><time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time></span>
      <span className="bl-meta-i"><span aria-hidden="true" className="bl-dot">·</span>{readingMinutes(post.body)} min read</span>
      {topic && <span className="bl-meta-i"><span aria-hidden="true" className="bl-dot">·</span>{post.topic}</span>}
    </p>
  );
}
