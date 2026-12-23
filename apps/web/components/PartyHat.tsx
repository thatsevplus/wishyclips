/** Minimal New Year hat: a flat cone with three sparks, for the corner of a badge. */
export function PartyHat({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M12 8 L18.5 21.5 Q12 24 5.5 21.5 Z" fill="#fff6e0" stroke="#fff6e0" strokeWidth="1" strokeLinejoin="round" />
      <path d="M9.6 13 L15.4 15.6 M7.6 17.2 L17 21" stroke="#e0a526" strokeWidth="1.8" fill="none" />
      <path d="M12 5 V1.5 M8.8 6 L6.5 3.6 M15.2 6 L17.5 3.6" stroke="#ffe9a3" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
