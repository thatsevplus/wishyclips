import { useId } from "react";

const BOWL = "M17 4h22c0 28-2 48-11 48S17 32 17 4z";

/** A thin champagne flute filling up while a video is made. */
export function ChampagneLoader({ className = "h-20" }: { className?: string }) {
  const clip = useId();
  return (
    <svg viewBox="0 0 56 88" className={className} role="img" aria-label="Loading">
      <defs>
        <clipPath id={clip}>
          <path d={BOWL} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <rect x="14" y="0" width="28" height="56" fill="#f2c14e" fillOpacity="0.85" className="champagne-liquid" />
        {[[24, 0], [31, 0.8], [28, 1.6]].map(([x, delay]) => (
          <circle key={x} cx={x} cy="46" r="1.3" fill="#fff6e0" className="champagne-bubble" style={{ animationDelay: `${delay}s` }} />
        ))}
      </g>
      <path d={`${BOWL}M28 52v30M18 83h20`} fill="none" stroke="#f7d57e" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
