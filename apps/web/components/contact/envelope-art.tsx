/**
 * The envelope, in wishyclips colours: midnight navy with gold edges and a gold
 * seal. The front is one panel and the letter slides out from behind it; the flap
 * hinges on its top edge. Body coordinates are 400 x 250 (aspect 1.6).
 */

const EDGE = "rgb(242 193 78 / 0.55)";
/** Square top corners (the flap's hinge), rounded bottom ones. */
const BODY_PATH = "M 0 0 H 400 V 238 Q 400 250 388 250 H 12 Q 0 250 0 238 Z";
const BODY_EDGE = "M 0 0 V 238 Q 0 250 12 250 H 388 Q 400 250 400 238 V 0";
const FLAP_PATH = "M 0 0 L 400 0 L 214 132 Q 200 142 186 132 Z";
const FLAP_EDGE = "M 0 0 L 186 132 Q 200 142 214 132 L 400 0";

/** Back panel: only its glow shows. */
export function EnvelopeBack() {
  return (
    <svg aria-hidden viewBox="0 0 400 250" className="absolute inset-0 h-full w-full overflow-visible">
      <defs>
        <filter id="env-glow" x="-20%" y="-30%" width="140%" height="180%">
          <feDropShadow dx="0" dy="0" stdDeviation="18" floodColor="#f2c14e" floodOpacity="0.25" />
        </filter>
      </defs>
      <path d={BODY_PATH} fill="#080c2b" filter="url(#env-glow)" />
    </svg>
  );
}

export function EnvelopeFront() {
  return (
    <svg aria-hidden viewBox="0 0 400 250" className="h-full w-full overflow-visible">
      <defs>
        <linearGradient id="env-front" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a2360" />
          <stop offset="1" stopColor="#0f1640" />
        </linearGradient>
      </defs>
      <path d={BODY_PATH} fill="url(#env-front)" />
      <path d={BODY_EDGE} fill="none" stroke={EDGE} strokeWidth="1" />
      <path d="M 0 0.5 H 400" stroke={EDGE} strokeWidth="1" />
      {/* A few fireworks sparks in the corners */}
      <g stroke="#f7d57e" strokeWidth="1.6" strokeLinecap="round" opacity="0.7">
        <path d="M48 196v-9M48 214v9M39 205h-9M57 205h9M42 199l-6-6M54 211l6 6M54 199l6-6M42 211l-6 6" />
      </g>
      <g stroke="#ff5d8f" strokeWidth="1.4" strokeLinecap="round" opacity="0.7">
        <path d="M352 168v-6M352 180v6M346 174h-6M358 174h6M348 170l-4-4M356 178l4 4M356 170l4-4M348 178l-4 4" />
      </g>
      <text x="200" y="222" textAnchor="middle" fontSize="13" letterSpacing="4" fill="#f7d57e" opacity="0.75" className="font-display">
        WISHYCLIPS
      </text>
    </svg>
  );
}

/** Both faces of the flap: navy outside, gold lining inside. */
export function FlapFaces() {
  return (
    <>
      <svg aria-hidden viewBox="0 0 400 142" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible [backface-visibility:hidden]">
        <defs>
          <linearGradient id="flap-out" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#202b70" />
            <stop offset="1" stopColor="#18215a" />
          </linearGradient>
        </defs>
        <path d={FLAP_PATH} fill="url(#flap-out)" />
        <path d={FLAP_EDGE} fill="none" stroke={EDGE} strokeWidth="1" />
      </svg>
      <svg aria-hidden viewBox="0 0 400 142" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible [backface-visibility:hidden] [transform:rotateY(180deg)]">
        <defs>
          <linearGradient id="flap-in" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f7d57e" />
            <stop offset="1" stopColor="#e0a528" />
          </linearGradient>
        </defs>
        <path d={FLAP_PATH} fill="url(#flap-in)" />
      </svg>
    </>
  );
}

/** Gold seal with the clapperboard mark. */
export function Seal() {
  return (
    <span
      aria-hidden
      className="absolute left-1/2 top-[92%] flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-gradient-to-b from-gold-200 to-gold-500 shadow-[0_2px_10px_#000a] [backface-visibility:hidden]"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo-mark.png" alt="" width={28} height={28} className="h-7 w-7" />
    </span>
  );
}
