/** Renders the "Happy New Year <year>" overlay used on every video. Run once per edition. */
import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const year = Number(process.argv[2] ?? new Date().getFullYear() + 1);
const out = path.resolve(import.meta.dirname, "../../../apps/web/assets/new-year-lettering.png");
const style = `font-family="'Segoe Script','Brush Script MT',cursive" font-weight="bold" text-anchor="middle" fill="url(#gold)" stroke="#2a1600" stroke-width="7" paint-order="stroke"`;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="300">
  <defs><linearGradient id="gold" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fff3c4"/><stop offset="1" stop-color="#eab238"/>
  </linearGradient></defs>
  <text x="360" y="130" font-size="74" ${style}>Happy New Year</text>
  <text x="360" y="245" font-size="92" ${style}>${year}</text>
</svg>`;

await mkdir(path.dirname(out), { recursive: true });
await sharp(Buffer.from(svg)).png().toFile(out);
console.log(out);
