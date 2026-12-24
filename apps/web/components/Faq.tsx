"use client";

import { useState } from "react";
import { ContactButton } from "./contact/ContactButton";

const QUESTIONS = [
  {
    q: "How does it work?",
    a: "Pick a scene and a vibe, add your two pictures and check the free preview. Once you pay, we animate it into a 5-second New Year video with fireworks. We do not keep or store your pictures.",
  },
  {
    q: "How do they get it?",
    a: "You get a link. Send it on WhatsApp, by email or anywhere else, or download the video. They open it on any phone, no app needed. The link works for 30 days. To land it right at midnight, schedule it from your own WhatsApp, or let us remind you by email.",
  },
  {
    q: "Not happy? One free redo per video.",
    a: "If the first take is not quite right, use your free redo on your order page. Same preview, another take.",
  },
];

/** One question. A grid row from 0fr to 1fr animates to the answer's natural height in every browser. */
function Item({ q, a, id }: { q: string; a: string; id: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-white/10">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={id}
        className="flex w-full cursor-pointer items-center justify-between gap-4 py-4 text-left font-semibold"
      >
        {q}
        <span
          aria-hidden
          className={`text-xl leading-none text-gold-300 transition-transform duration-300 motion-reduce:transition-none ${open ? "rotate-45" : ""}`}
        >
          +
        </span>
      </button>
      <div
        id={id}
        inert={!open}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <p className="pb-4 text-sm leading-relaxed text-champagne/70">{a}</p>
        </div>
      </div>
    </div>
  );
}

export function Faq() {
  return (
    <section aria-label="Frequently asked questions" className="mx-auto mt-16 w-full max-w-xl border-t border-white/10">
      {QUESTIONS.map(({ q, a }, i) => (
        <Item key={q} q={q} a={a} id={`faq-${i}`} />
      ))}
      <p className="pt-5 text-center text-sm text-champagne/60">
        Any other question?{" "}
        <ContactButton className="font-semibold text-gold-300 underline underline-offset-4 hover:text-gold-200">Contact us</ContactButton>,
        we answer fast.
      </p>
    </section>
  );
}
