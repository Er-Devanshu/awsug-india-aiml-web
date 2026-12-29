import Link from "next/link";
import { byTopic, sortPosts, topicCounts, type Post, type Topic } from "@/lib/blogs";
import { PostMeta } from "./PostMeta";
import { WriteForUs } from "./WriteForUs";
import { blogFonts } from "./fonts";

/* /blogs and /preview/blogs. One lead story, then two weighted second stories, then a plain dated list: a reading
   place, not a grid of cards. `base` is where post links point ("/blogs" or "/preview/blogs"). */
export function BlogIndex({ posts, topic, base }: { posts: Post[]; topic: Topic | null; base: string }) {
  const all = sortPosts(posts);
  const shown = byTopic(all, topic);
  const [lead, ...rest] = shown;
  const pair = rest.slice(0, 2);
  const list = rest.slice(2);
  const href = (p: Post) => `${base}/${p.slug}`;

  return (
    <div className={`bl ${blogFonts}`}>
      <header className="bl-top">
        <div className="wrap">
          <h1 className="bl-title">Blogs</h1>
          <p className="bl-lede">
            Members write about what they build with AI and machine learning on AWS: what they tried, the code that worked,
            and what they would do differently.
          </p>
        </div>
      </header>

      {all.length === 0 ? (
        <>
          <section className="bl-empty" aria-label="Posts">
            <div className="wrap"><p className="bl-empty-line">The first posts will appear here.</p></div>
          </section>
          <WriteForUs first />
        </>
      ) : (
        <>
          <section id="posts" className="bl-posts" aria-labelledby="bl-posts-title">
            <div className="wrap">
              <h2 id="bl-posts-title" className="sr-only">{topic ? `Posts about ${topic}` : "All posts"}</h2>
              <nav className="bl-topics" aria-label="Topics">
                <ul>
                  <li><TopicLink base={base} on={!topic} label="All topics" count={all.length} /></li>
                  {topicCounts(all).map((t) => (
                    <li key={t.topic}><TopicLink base={base} topic={t.topic} on={topic === t.topic} label={t.topic} count={t.count} /></li>
                  ))}
                </ul>
              </nav>

              {lead && (
                <article className="bl-lead">
                  <h3 className="bl-lead-title"><Link href={href(lead)}>{lead.title}</Link></h3>
                  <div className="bl-lead-side">
                    <p className="bl-lead-sum">{lead.summary}</p>
                    <PostMeta post={lead} topic />
                  </div>
                </article>
              )}

              {pair.length > 0 && (
                <div className={pair.length === 1 ? "bl-pair is-one" : "bl-pair"}>
                  {pair.map((p) => (
                    <article key={p.slug} className="bl-second">
                      <h3 className="bl-second-title"><Link href={href(p)}>{p.title}</Link></h3>
                      <p className="bl-second-sum">{p.summary}</p>
                      <PostMeta post={p} topic />
                    </article>
                  ))}
                </div>
              )}

              {list.length > 0 && (
                <ol className="bl-list" aria-label="More posts">
                  {list.map((p) => (
                    <li key={p.slug}>
                      <article className="bl-row">
                        <h3 className="bl-row-title"><Link href={href(p)}>{p.title}</Link></h3>
                        <p className="bl-row-sum">{p.summary}</p>
                        <PostMeta post={p} topic className="bl-meta bl-row-meta" />
                      </article>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </section>
          <WriteForUs />
        </>
      )}
    </div>
  );
}

function TopicLink({ base, topic, on, label, count }: { base: string; topic?: Topic; on: boolean; label: string; count: number }) {
  const to = topic ? `${base}?topic=${encodeURIComponent(topic)}` : base;
  return (
    <Link href={to} scroll={false} className="bl-topic" aria-current={on ? "page" : undefined}>
      {label}<span className="bl-topic-n"><span className="sr-only">, </span>{count}<span className="sr-only"> {count === 1 ? "post" : "posts"}</span></span>
    </Link>
  );
}
