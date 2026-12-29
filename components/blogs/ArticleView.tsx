import Link from "next/link";
import { Icon } from "@/components/Icon";
import { headings, nextPost, type Block, type HeadingRef, type Post } from "@/lib/blogs";
import { CodeBlock } from "./CodeBlock";
import { PostMeta } from "./PostMeta";
import { Rich } from "./Rich";
import { blogFonts } from "./fonts";

/* One post, made for reading: a ~68ch serif column, "On this page" sticky beside it on wide screens and folded
   into a <details> on phones, then the next post and the way back. `base` is "/blogs" or "/preview/blogs". */
export function ArticleView({ post, posts, base }: { post: Post; posts: Post[]; base: string }) {
  const toc = headings(post.body);
  const idAt = new Map(toc.map((h) => [h.index, h.id]));
  const next = nextPost(posts, post.slug);

  return (
    <div className={`bl ${blogFonts}`}>
      <article className="bl-art" aria-labelledby="bl-art-title">
        <div className="wrap bl-art-grid">
          <header className="bl-art-top">
            <Link href={base} className="bl-back"><Icon name="arrow" className="bl-back-ic" />All posts</Link>
            <h1 id="bl-art-title" className="bl-art-title">{post.title}</h1>
            <p className="bl-art-sum">{post.summary}</p>
            <PostMeta post={post} topic className="bl-meta bl-art-meta" />
          </header>

          {toc.length > 1 && (
            <>
              <details className="bl-toc-m">
                <summary>On this page<span className="bl-toc-m-n">{toc.length} sections</span></summary>
                <nav aria-label="On this page"><TocList toc={toc} /></nav>
              </details>
              <aside className="bl-toc-w">
                <nav aria-labelledby="bl-toc-w-h">
                  <h2 id="bl-toc-w-h" className="bl-toc-h">On this page</h2>
                  <TocList toc={toc} />
                </nav>
              </aside>
            </>
          )}

          <div className="bl-prose">
            {post.body.map((b, i) => <BlockView key={i} b={b} id={idAt.get(i)} />)}
          </div>

          <footer className="bl-art-end">
            {next && (
              <section className="bl-next" aria-labelledby="bl-next-h">
                <h2 id="bl-next-h" className="bl-next-h">Read next</h2>
                <p className="bl-next-title"><Link href={`${base}/${next.slug}`}>{next.title}</Link></p>
                <p className="bl-next-sum">{next.summary}</p>
                <PostMeta post={next} />
              </section>
            )}
            <Link href={base} className="bl-back bl-back-end"><Icon name="arrow" className="bl-back-ic" />Back to all posts</Link>
          </footer>
        </div>
      </article>
    </div>
  );
}

function TocList({ toc }: { toc: HeadingRef[] }) {
  return (
    <ol className="bl-toc">
      {toc.map((h) => (
        <li key={h.id} className={h.level === 3 ? "is-sub" : undefined}><a href={`#${h.id}`}><Rich text={h.text} /></a></li>
      ))}
    </ol>
  );
}

function BlockView({ b, id }: { b: Block; id?: string }) {
  switch (b.type) {
    case "paragraph": return <p><Rich text={b.text} /></p>;
    case "heading": return b.level === 2
      ? <h2 id={id} className="bl-p-h2"><Rich text={b.text} /></h2>
      : <h3 id={id} className="bl-p-h3"><Rich text={b.text} /></h3>;
    case "code": return <CodeBlock language={b.language} text={b.text} />;
    case "list": {
      const items = b.items.map((t, i) => <li key={i}><Rich text={t} /></li>);
      return b.ordered ? <ol className="bl-p-ol">{items}</ol> : <ul className="bl-p-ul">{items}</ul>;
    }
    case "quote": return <blockquote className="bl-p-quote"><p><Rich text={b.text} /></p></blockquote>;
  }
}
