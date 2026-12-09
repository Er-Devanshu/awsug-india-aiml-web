// Builds the site icons (app/icon.svg, app/apple-icon.png) from the themeable logo in components/logo-art.ts,
// in the site's orange, as crisp vectors: no glow, no dot texture. Run: node scripts/brand-icons.mjs
import fs from "fs";
import sharp from "sharp";
import { fileURLToPath } from "url";
const src = fs.readFileSync(new URL("../components/logo-art.ts", import.meta.url), "utf8");
const art = JSON.parse(src.match(/LOGO_ART = (".*");/s)[1]);
const svg = (bg) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="290 78 674 762">${bg ? `<rect x="290" y="78" width="674" height="762" fill="${bg}"/>` : ""}<style>.lg-glow,.lg-dots{display:none}.lg-hex{stroke-width:30px}.lg-bulb,.lg-base,.lg-fil,.lg-ray,.lg-cloud{stroke-width:20px}.lg-spark{stroke-width:16px}</style>${art
  .replace(/var\(--logo-primary,\s*#[0-9A-Fa-f]{6}\)/g, "#EA580C")
  .replace(/var\(--logo-accent,\s*#[0-9A-Fa-f]{6}\)/g, "#F59A3C")
  .replace(/var\(--logo-line,\s*#[0-9A-Fa-f]{6}\)/g, "#17130F")}</svg>`;
fs.writeFileSync(new URL("../app/icon.svg", import.meta.url), svg(""));
await sharp(Buffer.from(svg("#FBF4EA")), { density: 300 }).resize(180, 180, { fit: "contain", background: "#FBF4EA" }).png().toFile(fileURLToPath(new URL("../app/apple-icon.png", import.meta.url)));
console.log("icons written");
