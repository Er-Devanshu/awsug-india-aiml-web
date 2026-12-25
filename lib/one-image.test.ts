/**
 * "1 image 1 time" (owner, 25 Dec 2026): a photo appears in one place on the site only. Crops and resizes of the same
 * photo count as the same picture, so each file is mapped to the photo it was cut from. Not counted: event banners
 * (/images/events/, shown on their session card and in the /events banner stack by design), logos and icons, and a
 * picture's own light/dark pair in the same place.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
/** Which source photo a file is (crops in v2/ and v3/ share their source's name). Unknown files are their own photo. */
const source = (file: string) => {
  const f = file.replace(/^\/images\//, "");
  if (/^(event-speaker\.jpg|v[23]\/speaker-)/.test(f)) return "speaker (Wonderlane, Unsplash)";
  if (/^(events-tech-talks\.jpg|v[23]\/tech-talks-)/.test(f)) return "tech talks (Alexandre Pellaes, Unsplash)";
  if (/^(events-hands-on\.jpg|v[23]\/hands-on-)/.test(f)) return "hands-on (Annie Spratt, Unsplash)";
  if (/^(events-meetups\.jpg|v[23]\/meetups-)/.test(f)) return "meetups (Product School, Unsplash)";
  if (/^contact-skyline(-night)?\.webp$/.test(f)) return "contact skyline (light/dark pair)";
  return f;
};
const skip = (f: string) => f.startsWith("/images/events/") || /\.(svg|ico)$/.test(f) || f === "/images/share.png";

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) return files(p);
    return /\.(tsx?|css)$/.test(n) && !/\.test\.ts$/.test(n) ? [p] : [];
  });
}

test("every photo is used in one place only", () => {
  const places = new Map<string, Set<string>>();
  for (const dir of ["app", "components", "lib"]) {
    for (const file of files(join(ROOT, dir))) {
      const src = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, "");
      for (const m of src.matchAll(/\/images\/[A-Za-z0-9/_.-]+\.(?:jpe?g|webp|png|avif)/g)) {
        if (skip(m[0])) continue;
        const key = source(m[0]);
        if (!places.has(key)) places.set(key, new Set());
        places.get(key)!.add(file.slice(ROOT.length));
      }
    }
  }
  const repeats = [...places].filter(([, where]) => where.size > 1).map(([k, where]) => `${k}: ${[...where].join(", ")}`);
  assert.deepEqual(repeats, [], `the same photo is used in more than one place:\n${repeats.join("\n")}`);
});
