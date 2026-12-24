import Link from "next/link";
import { LEGAL } from "@/lib/legal";
import { ContactButton } from "./contact/ContactButton";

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
