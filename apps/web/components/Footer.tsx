import { Caveat } from "next/font/google";
import Link from "next/link";
import { LEGAL } from "@/lib/legal";
import { ContactButton } from "./contact/ContactButton";

const handwriting = Caveat({ subsets: ["latin"], weight: "600" });

const INSTAGRAM = "wishyclips";

/** A loose pen stroke ending in an arrowhead, it leaves the note and turns into the icon. */
function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 36" aria-hidden className={`h-7 w-10 shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 3C7 18 20 27 43 24M35 18l9 6-7 8" />
    </svg>
  );
}

/** Instagram icon with two handwritten notes pointing at it. */
function Instagram() {
  const profile = `https://www.instagram.com/${INSTAGRAM}/`;
  // The notes are raised above the icon's bottom edge so each arrow tip meets the middle of the icon.
  const note = `${handwriting.className} flex -translate-y-3 flex-col text-xl leading-none text-gold-300 hover:text-gold-200`;
  const external = { target: "_blank", rel: "noopener noreferrer" };

  return (
    <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-end gap-x-1">
      <a href={profile} {...external} className={`${note} items-end justify-self-end`}>
        <span className="-rotate-6">Follow</span>
        <Arrow className="mt-1" />
      </a>
      <a
        href={profile}
        {...external}
        aria-label={`@${INSTAGRAM} on Instagram`}
        className="grid h-11 w-11 place-items-center rounded-full border border-white/15 text-champagne transition-colors hover:border-gold-400 hover:text-gold-300"
      >
        <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.3" cy="6.7" r="0.6" fill="currentColor" />
        </svg>
      </a>
      {/* ig.me opens a direct message to the account. */}
      <a href={`https://ig.me/m/${INSTAGRAM}`} {...external} className={`${note} items-start justify-self-start`}>
        <span className="rotate-6 whitespace-nowrap">Send us a message</span>
        <Arrow className="mt-1 -scale-x-100" />
      </a>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="mx-auto mt-16 max-w-6xl px-5 pb-8 text-xs text-champagne/45 sm:px-8">
      {/* Divider: the mark between two lines that fade towards the edges. */}
      <div aria-hidden="true" className="flex items-center gap-5">
        <span className="h-px flex-1 bg-gradient-to-r from-transparent to-white/30" />
        {/* The mark has black lines: a thin white edge keeps them visible on the navy. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logo-mark.png"
          alt=""
          width={32}
          height={32}
          className="h-8 w-8 [filter:drop-shadow(1px_0_0_#fff)_drop-shadow(-1px_0_0_#fff)_drop-shadow(0_1px_0_#fff)_drop-shadow(0_-1px_0_#fff)]"
        />
        <span className="h-px flex-1 bg-gradient-to-l from-transparent to-white/30" />
      </div>
      <Instagram />
      <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
        <p>
          {LEGAL.brand} © {new Date().getFullYear()}
        </p>
        <nav className="flex gap-5">
          <Link href="/terms" className="hover:text-champagne">Terms (CGU)</Link>
          <Link href="/privacy" className="hover:text-champagne">Privacy policy</Link>
          <ContactButton className="hover:text-champagne">Contact</ContactButton>
        </nav>
      </div>
    </footer>
  );
}
