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
  // Art deco: spaced capitals over a large year flanked by thin rules.
  deco:
    `<defs>${gradient("#fff6dc", "#c99a3c")}</defs>` +
    `<g stroke="#e8c67a" stroke-width="3"><path d="M60 196H198M522 196H660M90 214H198M522 214H630"/></g>` +
    `<g fill="#e8c67a"><path d="M206 205l9-9 9 9-9 9zM496 205l9-9 9 9-9 9z"/></g>` +
    `<g font-family="'Palatino Linotype',Palatino,Georgia,serif" text-anchor="middle" paint-order="stroke" stroke="#0b0e24" stroke-linejoin="round">
      <text x="366" y="112" font-size="44" letter-spacing="12" font-weight="bold" fill="url(#g)" stroke-width="8">HAPPY NEW YEAR</text>
      <text x="363" y="240" font-size="104" letter-spacing="6" fill="url(#g)" stroke-width="9">${year}</text>
    </g>`,
  // Flowing white script with a warm glow and sparkler stars.
  sparkler:
    `<defs><filter id="glow" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="8"/></filter></defs>` +
    `<g filter="url(#glow)">${lines(`font-family="Gabriola,'Segoe Script',cursive" fill="#ffb52e" stroke="#ffb52e" stroke-width="12"`, [112, 128])}</g>` +
    lines(`font-family="Gabriola,'Segoe Script',cursive" fill="#fffdf5" stroke="#7a4a00" stroke-width="3"`, [112, 128]) +
    `<g fill="#ffe9a8">${[
      [78, 62, 1.5], [648, 78, 1.9], [206, 218, 1.1], [520, 232, 1.4], [120, 160, 0.8], [604, 184, 0.9], [360, 28, 0.8],
    ]
      .map(([x, y, s]) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-16C2-4 4-2 16 0C4 2 2 4 0 16C-2 4-4 2-16 0C-4-2-2-4 0-16z"/>`)
      .join("")}</g>`,
  // Rounded heavy letters, coloured one word at a time, with confetti around.
  confetti:
    `<g>${[
      [52, 70, 24, "#ff5d8f"], [96, 196, -30, "#4fd6ff"], [160, 250, 40, "#ffd34d"], [210, 34, -15, "#7ee081"], [520, 30, 25, "#4fd6ff"],
      [668, 92, -40, "#ffd34d"], [630, 210, 15, "#ff5d8f"], [560, 256, -25, "#7ee081"], [34, 140, 55, "#ffd34d"], [690, 156, 35, "#b98cff"],
    ]
      .map(([x, y, r, c]) => `<rect x="-11" y="-5" width="22" height="10" rx="3" fill="${c}" transform="translate(${x} ${y}) rotate(${r})"/>`)
      .join("")}</g>` +
    `<g font-family="'Cooper Black','Arial Rounded MT Bold','Segoe UI Black',sans-serif" text-anchor="middle" paint-order="stroke" stroke="#1b1140" stroke-width="14" stroke-linejoin="round">
      <text x="360" y="128" font-size="68"><tspan fill="#ff5d8f">Happy</tspan><tspan fill="#ffd34d" dx="26">New</tspan><tspan fill="#4fd6ff" dx="26">Year</tspan></text>
      <text x="360" y="244" font-size="108" fill="#ffffff">${year}</text>
    </g>`,
};

await mkdir(dir, { recursive: true });
for (const [name, body] of Object.entries(styles)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="300">${body}</svg>`;
  const out = path.join(dir, `${name}.png`);
  await sharp(Buffer.from(svg)).png().toFile(out);
  console.log(out);
}
