"use client";

import { useState } from "react";
import { ContactPanel } from "./ContactPanel";

/** A text link that opens the contact letter. */
export function ContactButton({ children, className }: { children: React.ReactNode; className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)} className={className}>
        {children}
      </button>
      {open && <ContactPanel onClose={() => setOpen(false)} />}
    </>
  );
}
