"use client";

import { useEffect, useRef, useState } from "react";
import { Caveat } from "next/font/google";
import { LEGAL } from "@/lib/legal";

const hand = Caveat({ subsets: ["latin"] });

const field =
  "w-full rounded-lg border border-night-950/15 bg-white px-3 text-base text-night-950 outline-none placeholder:text-night-950/35 focus:border-gold-500 focus:ring-2 focus:ring-gold-400/50 sm:text-sm";
const label = "mb-1 block text-xs font-medium text-night-950/60";

interface Props {
  /** Focus the first field once the letter is fully out. */
  ready: boolean;
  onClose: () => void;
  onSent: () => void;
}

/** The letter itself: a plain contact form. */
export function ContactForm({ ready, onClose, onSent }: Props) {
  const nameRef = useRef<HTMLInputElement>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (ready) nameRef.current?.focus({ preventScroll: true });
  }, [ready]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending || !ready) return;
    const body = JSON.stringify(Object.fromEntries(new FormData(e.currentTarget)));
    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body });
      if (res.ok) return onSent();
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      setError(data?.error ?? `That didn't go through. Write to ${LEGAL.email}.`);
    } catch {
      setError("You look offline. Try again in a moment.");
    }
    setSending(false);
  }

  return (
    <form onSubmit={submit} className="flex h-full flex-col px-5 pt-5 sm:px-6" style={{ paddingBottom: "calc(var(--env-h) * 0.95)" }}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id="contact-title" className="font-display text-xl font-bold leading-tight">
            Ask your question below
          </h2>
          <p className={`${hand.className} mt-1.5 text-xl leading-none text-night-950/60`}>To: the Wishy Team</p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close" className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-night-950/50 hover:bg-night-950/10 hover:text-night-950">
          ✕
        </button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <label className="block">
          <span className={label}>Name</span>
          <input ref={nameRef} name="name" required maxLength={100} autoComplete="name" className={`${field} h-10`} />
        </label>
        <label className="block">
          <span className={label}>Email</span>
          <input name="email" type="email" required maxLength={254} autoComplete="email" className={`${field} h-10`} />
        </label>
      </div>

      <label className="mt-3 flex min-h-0 flex-1 flex-col">
        <span className={label}>Message</span>
        <textarea name="message" required maxLength={5000} placeholder="A question, an idea, a clip that went sideways?" className={`${field} min-h-20 flex-1 resize-none py-2`} />
      </label>

      {/* Bots fill this. People never see it. */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />

      <div className="mt-3 flex items-center justify-between gap-3">
        <p role="alert" className="text-xs leading-snug text-red-700">
          {error}
        </p>
        <button type="submit" disabled={sending || !ready} className="btn btn-primary shrink-0 px-5 py-2.5 text-sm">
          {sending ? "Sending…" : "Send"}
          <svg viewBox="0 0 24 24" aria-hidden className="h-4 w-4" fill="currentColor">
            <path d="M2.5 20.5 22 12 2.5 3.5v6.6L15 12 2.5 13.9z" />
          </svg>
        </button>
      </div>
    </form>
  );
}
