/** Renders the "Happy New Year <year>" overlays, one per style. Run once per edition (uses the system fonts). */
import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const year = Number(process.argv[2] ?? new Date().getFullYear() + 1);
const dir = path.resolve(import.meta.dirname, "../../../apps/web/public/lettering");

const styles: Record<string, string> = {
  // A midnight flip clock: one card per digit of the new year.
  countdown: (() => {
    const cards = [...String(year)]
      .map((digit, i) => {
        const x = 118 + i * 124;
        return `<rect x="${x}" y="108" width="112" height="164" rx="16" fill="#000" opacity="0.4" transform="translate(0 8)"/>
          <rect x="${x}" y="108" width="112" height="164" rx="16" fill="#fff6e0"/>
          <path d="M${x} 190h112v66q0 16-16 16h-80q-16 0-16-16z" fill="#f0dfb4"/>
          <text x="${x + 56}" y="238" font-size="136" text-anchor="middle" fill="#0b1030">${digit}</text>
          <path d="M${x} 190h112" stroke="#0b1030" stroke-width="4"/>
          <path d="M${x} 180v20M${x + 112} 180v20" stroke="#f2c14e" stroke-width="10" stroke-linecap="round"/>`;
      })
      .join("");
    return `<g font-family="Bahnschrift,'Arial Narrow',sans-serif" font-weight="bold">
      <rect x="150" y="22" width="420" height="64" rx="32" fill="#0b1030" stroke="#f2c14e" stroke-width="3"/>
      <text x="362" y="68" font-size="40" letter-spacing="4" text-anchor="middle" fill="#ffd66b">HAPPY NEW YEAR</text>
      ${cards}
    </g>`;
  })(),
  // Upright serif capitals in polished gold, with a deep bronze edge.
  luxe: (() => {
    const text = (d: number, attrs: string) =>
      `<g transform="translate(0 ${d})" font-family="Cambria,Georgia,'Times New Roman',serif" font-weight="bold" text-anchor="middle" paint-order="stroke" stroke-linejoin="round" ${attrs}>
        <text x="360" y="108" font-size="60" letter-spacing="3">HAPPY NEW YEAR</text>
        <text x="360" y="246" font-size="140" letter-spacing="4">${year}</text>
      </g>`;
    return (
      // userSpaceOnUse: one set of metal bands per line of text.
      `<defs><linearGradient id="metal" gradientUnits="userSpaceOnUse" x1="0" y1="60" x2="0" y2="246">
        <stop offset="0" stop-color="#fffbe8"/><stop offset="0.14" stop-color="#f2c96a"/><stop offset="0.24" stop-color="#b9842a"/>
        <stop offset="0.3" stop-color="#fff6d5"/><stop offset="0.52" stop-color="#fffbe8"/><stop offset="0.74" stop-color="#efc25a"/>
        <stop offset="0.86" stop-color="#b9842a"/><stop offset="1" stop-color="#f7d98a"/></linearGradient></defs>` +
      text(9, `fill="#1a0f02" stroke="#1a0f02" stroke-width="10" opacity="0.75"`) +
      [6, 4, 2].map((d) => text(d, `fill="#7a4f12" stroke="#7a4f12" stroke-width="2"`)).join("") +
      text(0, `fill="url(#metal)" stroke="#5a3808" stroke-width="3"`)
    );
  })(),
  // Seventies letters: cream faces over a stepped coral and teal extrusion.
  retro: (() => {
    const text = (dx: number, dy: number, attrs: string) =>
      `<g transform="translate(${dx} ${dy})" font-family="'Segoe UI Black','Arial Black',sans-serif" font-weight="900" font-style="italic" text-anchor="middle" paint-order="stroke" stroke-linejoin="round" ${attrs}>
        <text x="356" y="112" font-size="62">HAPPY NEW YEAR</text>
        <text x="356" y="240" font-size="128">${year}</text>
      </g>`;
    const layers = [
      text(14, 14, `fill="#12324a" stroke="#12324a" stroke-width="10"`),
      ...[12, 10, 8].map((d) => text(d, d, `fill="#1fb5ad"`)),
      ...[6, 4, 2].map((d) => text(d, d, `fill="#ff6a4d"`)),
      text(0, 0, `fill="#fff1cf" stroke="#12324a" stroke-width="3"`),
    ];
    return layers.join("");
  })(),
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
