import { readFileSync } from "node:fs";
import { notFound } from "next/navigation";
import { isVisible } from "@/lib/pages";
import { join } from "node:path";
import { Icon } from "@/components/Icon";
import { Reveal } from "@/components/Reveal";
import { site } from "@/lib/site";
import { pageMeta } from "@/lib/seo";
import { NewTab } from "@/components/NewTab";

export const metadata = pageMeta("/code-of-conduct", "Code of Conduct · AWS User Group India AI/ML",
  "The rules for AWS User Group India AI/ML events, chats and social channels, and how to report a problem.");

type Block = { kind: "p"; text: string } | { kind: "ul"; items: string[] };
type Section = { id: string; title: string; blocks: Block[] };

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, "").trim().replace(/ +/g, "-");

/** Reads CODE_OF_CONDUCT.md at build time: the version line from the intro, and every section from "Our pledge" up to "Sources". */
function load() {
  const md = readFileSync(join(process.cwd(), "CODE_OF_CONDUCT.md"), "utf8");
  const meta = (md.match(/^> (Version .+)$/m)?.[1] ?? "").replace(/\*\*/g, "");
  const sections: Section[] = [];
  for (const raw of md.slice(md.indexOf("## Our pledge"), md.indexOf("## Sources")).split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("## ")) { sections.push({ id: slug(line.slice(3)), title: line.slice(3), blocks: [] }); continue; }
    const blocks = sections.at(-1)!.blocks;
    if (line.startsWith("- ")) {
      const last = blocks.at(-1);
      if (last?.kind === "ul") last.items.push(line.slice(2));
      else blocks.push({ kind: "ul", items: [line.slice(2)] });
    } else blocks.push({ kind: "p", text: line });
  }
  const nice = (m: string) => m.replace(/(\d{4})-(\d{2})-(\d{2})/, (_, y, mo, d) => `${+d} ${["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][+mo - 1]} ${y}`);
  return { meta: meta.split(" · ").map(nice), sections };
}

/** Inline Markdown: **bold**, [text](url) and bare email addresses. */
function Inline({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\)|[\w.+-]+@[\w-]+(?:\.[\w-]+)+)/g);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith("**")) return <b key={i}>{p.slice(2, -2)}</b>;
        const link = p.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (link) return link[2].startsWith("mailto:") ? <a key={i} href={link[2]}>{link[1]}</a> : <a key={i} href={link[2]} target="_blank" rel="noopener">{link[1]}<NewTab /></a>;
        if (/^[\w.+-]+@[\w-]+(?:\.[\w-]+)+$/.test(p)) return <a key={i} href={`mailto:${p}`}>{p}</a>;
        return p;
      })}
    </>
  );
}

const items = (s: Section) => s.blocks.flatMap((b) => (b.kind === "ul" ? b.items : []));
const paras = (s: Section) => s.blocks.flatMap((b) => (b.kind === "p" ? [b.text] : []));

/** Each section gets its own treatment, picked by its heading; an unknown heading falls back to plain text. */
function Body({ s }: { s: Section }) {
  switch (s.id) {
    case "our-pledge":
      return <>{paras(s).map((t) => <p key={t} className="cc-pledge"><Inline text={t} /></p>)}</>;
    case "what-we-expect":
      return (
        <ol className="cc-do">
          {items(s).map((t) => <li key={t}><span className="cc-do-ic"><Icon name="check" className="size-5" /></span><span><Inline text={t} /></span></li>)}
        </ol>
      );
    case "whats-not-allowed":
      return (
        <ul className="cc-dont">
          {items(s).map((t) => <li key={t}><span className="cc-dont-ic"><Icon name="close" className="size-4" /></span><span><Inline text={t} /></span></li>)}
        </ul>
      );
    case "online-events":
      return (
        <ul className="cc-online">
          {items(s).map((t, i) => <li key={t}><Icon name={i === 0 ? "laptop" : "mic"} className="cc-online-ic" /><span><Inline text={t} /></span></li>)}
        </ul>
      );
    case "reporting-a-problem":
      return (
        <ul className="cc-report">
          {items(s).map((t) => {
            const m = t.match(/^\*\*(.+?):?\*\*:?\s*(.*)$/);
            const urgent = /emergency/i.test(t);
            return (
              <li key={t} className={urgent ? "is-urgent" : undefined}>
                {m ? <><b className="cc-report-h">{m[1].replace(/:$/, "")}</b><span><Inline text={/^\S+@/.test(m[2]) ? m[2] : m[2].charAt(0).toUpperCase() + m[2].slice(1)} /></span></> : <span><Inline text={t} /></span>}
              </li>
            );
          })}
        </ul>
      );
    case "what-happens-next":
      return <>{paras(s).map((t) => <p key={t} className="cc-next"><Inline text={t} /></p>)}</>;
    default:
      return <>{s.blocks.map((b, i) => (b.kind === "ul" ? <ul key={i}>{b.items.map((t) => <li key={t}><Inline text={t} /></li>)}</ul> : <p key={i}><Inline text={b.text} /></p>))}</>;
  }
}

export default async function CodeOfConductPage() {
  if (!(await isVisible("code-of-conduct"))) notFound(); // switched off by a Community Leader
  const { meta, sections } = load();
  return (
    <div className="cc">
      <section className="cc-top">
        <div className="wrap cc-top-grid">
          <Reveal>
            <h1 className="cc-title">Code of Conduct</h1>
            <p className="cc-lede">
              We adopt the <a href="https://aws.amazon.com/codeofconduct/" target="_blank" rel="noopener">AWS Code of Conduct<NewTab /></a> and add rules for our own
              online and in-person meetups. They apply to our events, chats, social channels and this website.
            </p>
            {meta.length > 1 && <ul className="cc-meta">{meta.map((m) => <li key={m}>{m}</li>)}</ul>}
          </Reveal>
          <Reveal className="cc-help" delay={120}>
            <h2>Something wrong right now?</h2>
            <p>We&rsquo;re here to help. Message the organisers on Meetup{site.contactEmail && <>, <a href={`mailto:${site.contactEmail}`}>email us</a>,</>} or find one of us at the venue.</p>
            <div className="cc-help-actions">
              <a href={site.meetupUrl} target="_blank" rel="noopener" className="cc-help-btn">Message on Meetup <Icon name="arrow" className="size-5" /><NewTab /></a>
              <a href="#reporting-a-problem" className="cc-help-link">All ways to report</a>
            </div>
          </Reveal>
        </div>
      </section>

      <div className="wrap cc-layout">
        <nav className="cc-toc" aria-label="On this page">
          <ol>{sections.map((s, i) => <li key={s.id}><a href={`#${s.id}`}><span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>{s.title}</a></li>)}</ol>
        </nav>
        <div className="cc-body">
          {sections.map((s, i) => (
            <section key={s.id} id={s.id} className={`cc-sec cc-sec-${s.id}`} aria-labelledby={`${s.id}-h`}>
              <h2 id={`${s.id}-h`} className="cc-h2"><span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>{s.title}</h2>
              <Body s={s} />
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
