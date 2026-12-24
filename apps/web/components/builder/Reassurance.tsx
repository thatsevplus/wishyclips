const POINTS = [
  { title: "One free redo included", text: "Not happy with the first take? Get another.", path: "M4 12a8 8 0 1 1 2.6 5.9M4 20v-5h5" },
  { title: "Available for 30 days", text: "Watch, send or download it any time.", path: "M5 5h14v15H5zM5 10h14M9 3v4M15 3v4" },
  { title: "Plays right in your messages", text: "Send the video on WhatsApp, or a looping GIF.", path: "M4 5h16v11H9l-5 4zM10 8.5l5 2.5-5 2.5z" },
];

/** Why it is safe to pay. */
export function Reassurance() {
  return (
    <ul className="flex flex-col gap-3 rounded-2xl border border-white/10 px-4 py-4">
      {POINTS.map((p) => (
        <li key={p.title} className="flex items-start gap-3">
          <svg viewBox="0 0 24 24" aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-gold-300" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d={p.path} />
          </svg>
          <span>
            <span className="block text-sm font-semibold">{p.title}</span>
            <span className="block text-xs text-champagne/55">{p.text}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
