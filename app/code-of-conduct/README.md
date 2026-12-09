# app/code-of-conduct/ · Code of Conduct page

> `/code-of-conduct`: the community rules, shown on the site straight from the repository file.

[← Back to app/](../README.md)

| File | Purpose |
|---|---|
| [`page.tsx`](page.tsx) | Reads [`CODE_OF_CONDUCT.md`](../../CODE_OF_CONDUCT.md) at build time and renders the sections from "Our pledge" up to (not including) "Sources" |

## How it works

- **One source:** edit `CODE_OF_CONDUCT.md` only. The page picks up the change on the next build.
- **Supported Markdown:** `## ` headings, `- ` bullet lists, paragraphs, `**bold**`, `[links](url)` and plain email addresses (turned into `mailto:` links). Anything else shows as plain text.
- The banner, contents list and "Sources" section of the file are not shown on the site.
