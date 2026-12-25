// Makes the bold "screen" versions of our emblem for small or distant use (the stage screen in the Home event scene).
// Same drawing as the official assets/brand/logo-kit/logo-mark-for-light.svg: the fine dot pattern is dropped and every
// line is thickened evenly, keeping the gaps around the clouds. On the screen the emblem sits beside the group's name,
// which the scene sets in the logo's own typeface (Inter) as live text, so no outline is ever added to letters.
// The official files are only read, never changed.
// Run: node scripts/screen-logo.mjs
import { readFileSync, writeFileSync } from "node:fs";

const SRC = "assets/brand/logo-kit/logo-mark-for-light.svg";
const OUT = "public/images/brand";
const WAYS = [
  // [output, accent (hexagon, filament, sparkles), line colour] — colours from the brand tokens and logo kit
  ["logo-mark-orange-screen.svg", "#F27A1A", "#17130F"],
  ["logo-mark-purple-screen.svg", "#9050E8", "#0F1D36"],
];

for (const [out, accent, ink] of WAYS) {
  let s = readFileSync(SRC, "utf8");
  s = s.replace(/<metadata>[\s\S]*?<\/metadata>/, "").replace(/\s*xmlns:c2pa="[^"]*"/, "");
  s = s.replace(/<g clip-path="url\(#hexclip\)">[\s\S]*?<\/g>/, ""); // the dot pattern turns to noise when small
  s = s.replace(/stroke="black" stroke-width="22"/g, 'stroke="black" stroke-width="38"'); // keep the gap around thicker clouds
  s = s.replace(/stroke="url\(#hexgrad\)" stroke-width="9"/, `stroke="${accent}" stroke-width="22"`);
  s = s.replace(/stroke-width="(6|7|8)"/g, (_, w) => `stroke-width="${Math.round(+w * 2.4)}"`);
  s = s.replace(/#9050E8|#B05EF8/g, accent).replace(/#0F1D36/g, ink);
  s = s.replace(/aria-label="[^"]*"/, 'aria-label="AWS User Groups India AI/ML emblem (bold version for screens)"');
  writeFileSync(`${OUT}/${out}`, s);
  console.log(out, s.length, "bytes");
}
