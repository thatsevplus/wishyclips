/** Three dots pulsing one after the other, in the text colour of their parent. */
export function DotPulse({ label }: { label: string }) {
  return (
    <span role="status" aria-label={label} className="inline-flex h-6 items-center gap-1.5">
      {[0, 1, 2].map((i) => (
        <span key={i} className="dot-pulse h-2 w-2 rounded-full bg-current" style={{ animationDelay: `${i * 0.16}s` }} />
      ))}
    </span>
  );
}
