// Keeps every Markdown file on one template: animated banner, badges, links, table of contents, footer.
//   npm run docs         rewrites the frame and the banner of each file that starts with a <!-- doc {…} --> line
//   npm run docs:check   changes nothing; fails on broken links, missing anchors, missing images or a stale frame
// Write only what sits between the two frames. Settings live in the doc line:
//   title, tagline (one line under the title), section (small label above it),
//   badges [[label, value, hex?]], links [[label, path]], plain (true: no back-to-top links between sections)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const BANNERS = "assets/brand/readme/banners";
const CHECK = process.argv.includes("--check");
const SKIP = new Set(["node_modules", ".next", ".git", ".open-next"]);
const PURPLE = ["9050E8", "B05EF8", "0F1D36"];
const TOP = '<p align="right"><a href="#top">↑ back to top</a></p>';

const walk = (dir) => fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((e) => {
  const p = path.posix.join(dir, e.name);
  return e.isDirectory() ? (SKIP.has(e.name) ? [] : walk(p)) : p.endsWith(".md") ? [p] : [];
});
const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
const exists = (p) => fs.existsSync(path.join(ROOT, p));
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const rel = (from, to) => path.posix.relative(path.posix.dirname(from), to);

/** Lines outside fenced code blocks, so a # comment in a code sample is never read as a heading. */
const prose = (md) => { let code = false; return md.split("\n").filter((l) => (/^\s*(```|~~~)/.test(l) ? ((code = !code), false) : !code)); };
/** The anchor GitHub gives a heading. */
const slug = (h) => h.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").toLowerCase().replace(/[^\p{L}\p{N}\p{M}\s_-]/gu, "").trimEnd().replace(/ /g, "-");
const headings = (md, level) => prose(md).map((l) => new RegExp(`^#{${level}} (.+)$`).exec(l)?.[1]).filter(Boolean);

// The finished banner for "Contributing" is the artwork; only its three text lines change.
const ART = read(`${BANNERS}/contributing.svg`);
function banner({ title, tagline = "", section }) {
  const size = title.length <= 24 ? 56 : title.length <= 34 ? 46 : title.length <= 44 ? 37 : 30;
  const text = (y, attrs, s) => `<text x="64" y="${y}" class="t" ${attrs}>${esc(s)}</text>`;
  const lines = [
    text(72, 'font-size="14" font-weight="700" letter-spacing="3" fill="#C99BFA"', `AWS USER GROUP INDIA AI/ML · ${section.toUpperCase()}`),
    text(size > 40 ? 138 : 128, `font-size="${size}" font-weight="700" fill="url(#ttl)" letter-spacing="-.5"`, title),
    text(176, 'font-size="19" fill="#B8C2D9"', tagline),
  ].join("\n");
  return ART.replace(/aria-label="[^"]*"/, `aria-label="${esc(title)}"`).replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<g class="rise">\n[\s\S]*?\n<\/g>/, `<g class="rise">\n${lines}\n</g>`);
}

const bannerPath = (file) => {
  const name = file.replace(/\.md$/, "").replaceAll("/", "--").toLowerCase() + ".svg";
  return file.startsWith("docs/") ? `docs/_banners/${name}` : `${BANNERS}/${name}`;
};
const badge = ([label, value, color], i) => {
  const s = (t) => encodeURIComponent(String(t).replaceAll("-", "--").replaceAll("_", "__"));
  return `![${label}: ${value}](https://img.shields.io/badge/${s(label)}-${s(value)}-${color ?? PURPLE[i % 3]}?style=for-the-badge)`;
};

/** Links to the README of each parent folder, then this file's title. */
function trail(file, title) {
  const out = [`[Project README](${rel(file, "README.md")})`];
  const dirs = path.posix.dirname(file).split("/").filter((d) => d !== ".");
  dirs.forEach((d, i) => {
    const r = [...dirs.slice(0, i + 1), "README.md"].join("/");
    if (r !== file && exists(r)) out.push(`[${d}](${rel(file, r)})`);
  });
  return [...out, title].join(" › ");
}

const DOC = /^<!-- doc (\{.*\}) -->\n/;
const HEADER = /<!-- header: written by scripts\/docs\.mjs -->[\s\S]*?<!-- \/header -->\n*/;
const FOOTER = /\n*<!-- footer: written by scripts\/docs\.mjs -->[\s\S]*$/;

function render(file, md) {
  const doc = JSON.parse(DOC.exec(md)[1]);
  const body = md.replace(DOC, "").replace(HEADER, "").replace(FOOTER, "").split(`${TOP}\n\n`).join("").trim();
  const h2 = headings(body, 2);
  const intro = [
    '<a id="top"></a>', "", '<div align="center">', "",
    `<img src="${rel(file, bannerPath(file))}" alt="${esc(doc.title)}${doc.tagline ? `. ${esc(doc.tagline)}` : ""}" width="100%">`, "",
    ...(doc.badges?.length ? [doc.badges.map(badge).join("\n"), ""] : []),
    `<sub>${trail(file, doc.title)}</sub>`, "",
    ...(doc.links?.length ? [doc.links.map(([l, p]) => `[**${l}**](${p})`).join(" · "), ""] : []),
    "</div>", "",
    ...(h2.length > 2 ? ["<details>", "<summary><b>📑 Table of contents</b></summary>", "", ...h2.map((h) => `- [${h.replace(/^\p{Extended_Pictographic}️? /u, "")}](#${slug(h)})`), "", "</details>", ""] : []),
    "---", "",
  ];
  let seen = 0, code = false;
  const main = doc.plain || h2.length < 4 ? body : body.split("\n").flatMap((l) => {
    if (/^\s*(```|~~~)/.test(l)) code = !code;
    return !code && l.startsWith("## ") && seen++ > 0 ? [TOP, "", l] : [l];
  }).join("\n");
  const foot = [
    "---", "", '<div align="center">', "", `<img src="${rel(file, "assets/brand/readme/footer.svg")}" alt="" width="100%">`, "",
    "**Made with 💜 by the AWS User Group India AI/ML community**", "",
    `<sub><a href="#top">↑ back to top</a> · <a href="${rel(file, "README.md")}">Project README</a></sub>`, "", "</div>", "",
  ];
  return [
    `<!-- doc ${JSON.stringify(doc)} -->`, "<!-- header: written by scripts/docs.mjs -->", ...intro, "<!-- /header -->", "",
    main, "", "<!-- footer: written by scripts/docs.mjs -->", ...foot,
  ].join("\n");
}

const files = walk(".").filter((f) => !f.includes("/_removed/"));
const problems = [];
let written = 0;
for (const file of files) {
  const md = read(file);
  if (!DOC.test(md)) continue;
  const doc = JSON.parse(DOC.exec(md)[1]);
  for (const [p, next] of [[file, render(file, md)], [bannerPath(file), banner(doc)]]) {
    if (exists(p) && read(p) === next) continue;
    if (CHECK) problems.push(`${p}: out of date, run npm run docs`);
    else { fs.writeFileSync(path.join(ROOT, p), next); written++; }
  }
}

const anchors = new Map();
const anchorsOf = (p) => {
  if (!anchors.has(p)) {
    const lines = prose(read(p)), seen = {}, out = new Set();
    for (const l of lines) {
      const h = /^#{1,6} (.+)$/.exec(l)?.[1];
      if (h) { const s = slug(h); out.add(seen[s] ? `${s}-${seen[s]}` : s); seen[s] = (seen[s] ?? 0) + 1; }
      for (const m of l.matchAll(/\bid="([^"]+)"/g)) out.add(m[1]);
    }
    anchors.set(p, out);
  }
  return anchors.get(p);
};
for (const file of files) {
  const text = prose(read(file)).join("\n").replace(/`[^`\n]*`/g, (m) => "x".repeat(m.length));
  for (const m of text.matchAll(/\]\(([^)\s]+)\)|\b(?:href|src)="([^"]+)"/g)) {
    const url = m[1] ?? m[2];
    if (/^(https?:|mailto:)/.test(url)) continue;
    const [to, hash] = url.split("#");
    const target = to ? path.posix.join(path.posix.dirname(file), decodeURIComponent(to)) : file;
    if (!exists(target)) problems.push(`${file}: broken link ${url}`);
    else if (!file.startsWith("docs/") && target.startsWith("docs/")) problems.push(`${file}: links to ${url}, which is private and not on GitHub`);
    else if (hash && target.endsWith(".md") && !anchorsOf(target).has(hash)) problems.push(`${file}: no heading for ${url}`);
  }
}
if (!CHECK) console.log(`${written} files written`);
if (problems.length) { console.error(problems.join("\n")); process.exitCode = 1; } else console.log(`${files.length} Markdown files checked: links, anchors and images are fine`);
