/** Renders the "Happy New Year <year>" overlays, one per style. Run once per edition (uses the system fonts). */
import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const year = Number(process.argv[2] ?? new Date().getFullYear() + 1);
const dir = path.resolve(import.meta.dirname, "../../../apps/web/public/lettering");

const gradient = (from: string, to: string) =>
  `<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient>`;

/** Two centred lines: the greeting at y=130, the year at y=245. */
function lines(attrs: string, sizes: [number, number], greeting = "Happy New Year") {
  return `<text x="360" y="130" font-size="${sizes[0]}" text-anchor="middle" paint-order="stroke" ${attrs}>${greeting}</text>
  <text x="360" y="245" font-size="${sizes[1]}" text-anchor="middle" paint-order="stroke" ${attrs}>${year}</text>`;
}

const styles: Record<string, string> = {
  gold:
    `<defs>${gradient("#fff3c4", "#eab238")}</defs>` +
    lines(`font-family="'Segoe Script','Brush Script MT',cursive" font-weight="bold" fill="url(#g)" stroke="#2a1600" stroke-width="7"`, [74, 92]),
  neon:
    `<defs><filter id="glow" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="9"/></filter></defs>` +
    `<g filter="url(#glow)">${lines(`font-family="'Segoe Print','Comic Sans MS',cursive" font-weight="bold" fill="#ff2fa8" stroke="#ff2fa8" stroke-width="10"`, [66, 96])}</g>` +
    lines(`font-family="'Segoe Print','Comic Sans MS',cursive" font-weight="bold" fill="#ffffff" stroke="#ff5cc0" stroke-width="3"`, [66, 96]),
  party:
    `<defs>${gradient("#ffffff", "#ffe08a")}</defs>` +
    lines(`font-family="Impact,'Arial Black',sans-serif" letter-spacing="2" fill="url(#g)" stroke="#e01e6b" stroke-width="12" stroke-linejoin="round"`, [80, 112], "HAPPY NEW YEAR"),
  classic:
    `<defs>${gradient("#ffffff", "#e9dcc0")}</defs>` +
    lines(`font-family="Georgia,'Times New Roman',serif" font-style="italic" fill="url(#g)" stroke="#0b0e24" stroke-width="6"`, [78, 96]),
};

await mkdir(dir, { recursive: true });
for (const [name, body] of Object.entries(styles)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="300">${body}</svg>`;
  const out = path.join(dir, `${name}.png`);
  await sharp(Buffer.from(svg)).png().toFile(out);
  console.log(out);
}
