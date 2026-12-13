// Writes public/images/skyline-mask.svg: the About page's landmarks as one light file. The testimonial cards use it as a
// CSS mask, so the theme decides the colour. Run after build.mjs: node scripts/skyline/silhouette.mjs
import { writeFileSync } from "node:fs";
import { ROW, SCENE } from "../../components/skyline-data.ts";

const round = (d) => d.replace(/-?\d+\.\d+/g, (n) => String(Math.round(n * 10) / 10));
const TOP = 76, H = 200; // the ground is at y = 276
const marks = ROW.map((l) => `<path d="${round(l.o)}" fill-opacity=".34"/>${l.lines ? `<path d="${round(l.lines)}" fill="none" stroke-opacity=".7"/>` : ""}`).join("");
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${SCENE.W}" height="${H}" viewBox="0 ${TOP} ${SCENE.W} ${H}"><g stroke="#000" stroke-width="1.1" stroke-linejoin="round">${marks}</g></svg>`;
writeFileSync(new URL("../../public/images/skyline-mask.svg", import.meta.url), svg);
console.log("skyline-mask.svg", Math.round(svg.length / 1024), "KB");
