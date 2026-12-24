"use client";

import { useMemo, useState } from "react";

const POPULAR = [
  "Europe/Paris", "Europe/London", "Europe/Madrid", "Europe/Berlin", "America/New_York", "America/Chicago",
  "America/Los_Angeles", "America/Toronto", "America/Sao_Paulo", "Africa/Casablanca", "Asia/Dubai", "Asia/Kolkata",
  "Asia/Singapore", "Asia/Tokyo", "Australia/Sydney", "Pacific/Auckland",
];

const all = (() => {
  try {
    return Intl.supportedValuesOf("timeZone");
  } catch {
    return POPULAR;
  }
})();

const city = (tz: string) => tz.split("/").pop()!.replace(/_/g, " ");
const region = (tz: string) => tz.split("/").slice(0, -1).join(", ").replace(/_/g, " ");
const offset = (tz: string) =>
  new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "shortOffset" })
    .formatToParts(new Date())
    .find((p) => p.type === "timeZoneName")?.value ?? "";

/** Find your city: popular ones first, search for the rest. */
export function TimeZonePicker({ value, onChange }: { value: string; onChange: (tz: string) => void }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return POPULAR;
    return all.filter((tz) => tz.replace(/_/g, " ").toLowerCase().includes(q)).slice(0, 30);
  }, [query]);

  function pick(tz: string) {
    onChange(tz);
    setOpen(false);
    setQuery("");
  }

  return (
    <div className="border-t border-white/10">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-center justify-between gap-3 py-3 text-left text-sm">
        <span className="text-champagne/55">Timezone</span>
        <span className="flex min-w-0 items-center gap-2">
          <span className="truncate font-medium">
            {city(value)} <span className="text-champagne/45">{offset(value)}</span>
          </span>
          <svg viewBox="0 0 24 24" aria-hidden className={`h-4 w-4 shrink-0 text-gold-300 transition-transform ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </span>
      </button>

      {open && (
        <div onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && results[0]) pick(results[0]);
            }}
            placeholder="Search a city"
            aria-label="Search your city"
            className="w-full border-b border-white/15 bg-transparent py-2 text-base text-champagne placeholder:text-champagne/35 focus:border-gold-400 focus:outline-none"
          />
          <ul className="mt-1 max-h-48 overflow-y-auto pr-4 [scrollbar-color:rgba(255,255,255,0.2)_transparent] [scrollbar-width:thin]">
            {results.map((tz) => (
              <li key={tz}>
                <button
                  type="button"
                  onClick={() => pick(tz)}
                  aria-current={tz === value}
                  className={`flex w-full items-center justify-between gap-3 py-2 text-left text-sm hover:text-gold-200 ${tz === value ? "text-gold-300" : "text-champagne/80"}`}
                >
                  <span className="truncate font-medium">{city(tz)}</span>
                  <span className="shrink-0 text-xs opacity-60">{offset(tz)}</span>
                </button>
              </li>
            ))}
            {results.length === 0 && <li className="px-3 py-3 text-sm text-champagne/50">No city found. Try the closest big one.</li>}
          </ul>
        </div>
      )}
    </div>
  );
}
