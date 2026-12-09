import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";

export const metadata: Metadata = { title: "Code of Conduct · AWS User Group India AI/ML" };

type Block = { kind: "h2" | "p"; text: string } | { kind: "ul"; items: string[] };

/** Reads CODE_OF_CONDUCT.md at build time, from "Our pledge" up to "Sources", so the repo file stays the single source. */
function loadBlocks(): Block[] {
  const md = readFileSync(join(process.cwd(), "CODE_OF_CONDUCT.md"), "utf8");
  const body = md.slice(md.indexOf("## Our pledge"), md.indexOf("## Sources"));
  const blocks: Block[] = [];
  for (const raw of body.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("## ")) blocks.push({ kind: "h2", text: line.slice(3) });
    else if (line.startsWith("- ")) {
      const last = blocks.at(-1);
      if (last?.kind === "ul") last.items.push(line.slice(2));
      else blocks.push({ kind: "ul", items: [line.slice(2)] });
    } else blocks.push({ kind: "p", text: line });
  }
  return blocks;
}

/** Inline Markdown: **bold**, [text](url) and bare email addresses. */
function Inline({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\)|[\w.+-]+@[\w-]+\.[\w.]+)/g);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith("**")) return <b key={i}>{p.slice(2, -2)}</b>;
        const link = p.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (link) return <a key={i} href={link[2]} target="_blank" rel="noopener">{link[1]}</a>;
        if (/^[\w.+-]+@[\w-]+\.[\w.]+$/.test(p)) return <a key={i} href={`mailto:${p}`}>{p}</a>;
        return p;
      })}
    </>
  );
}

export default function CodeOfConductPage() {
  const blocks = loadBlocks();
  return (
    <>
      <PageIntro eyebrow="Community rules" title="Code of Conduct">
        We adopt the <a className="text-orange-700 underline" href="https://aws.amazon.com/codeofconduct/" target="_blank" rel="noopener">AWS Code of Conduct</a> and
        add rules for our own online and in-person meetups. Version 1.0, proposed and awaiting the organisers&apos; approval.
      </PageIntro>
      <section className="bg-cream pb-24">
        <div className="wrap"><div className="coc">
          {blocks.map((b, i) =>
            b.kind === "h2" ? <h2 key={i}>{b.text}</h2>
            : b.kind === "ul" ? <ul key={i}>{b.items.map((t, j) => <li key={j}><Inline text={t} /></li>)}</ul>
            : <p key={i}><Inline text={b.text} /></p>,
          )}
        </div></div>
      </section>
    </>
  );
}
