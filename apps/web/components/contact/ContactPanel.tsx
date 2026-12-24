"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import confetti from "canvas-confetti";
import { ContactForm } from "./ContactForm";
import { EnvelopeBack, EnvelopeFront, FlapFaces, Seal } from "./envelope-art";

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

/**
 * An envelope rises from the bottom of the screen, the flap opens and the letter
 * slides out: the letter is the contact form. Closing reverses it; a sent
 * message flies the envelope off the top.
 */
export function ContactPanel({ onClose }: { onClose: () => void }) {
  const [up, setUp] = useState(false);
  const [flapOpen, setFlapOpen] = useState(false);
  const [flapBehind, setFlapBehind] = useState(false);
  const [letterUp, setLetterUp] = useState(false);
  const [ready, setReady] = useState(false);
  const [flying, setFlying] = useState(false);
  const [sent, setSent] = useState(false);
  const busy = useRef(false);
  const timers = useRef<number[]>([]);
  const reduced = useRef(false);

  const wait = useCallback(
    (ms: number) => new Promise<void>((done) => timers.current.push(window.setTimeout(done, reduced.current ? 0 : ms))),
    [],
  );

  // Opening: the envelope rises, the flap flips, the letter slides out.
  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const previous = document.activeElement as HTMLElement | null;
    document.documentElement.style.overflow = "hidden";
    void (async () => {
      await wait(30);
      setUp(true);
      await wait(520);
      setFlapOpen(true);
      await wait(150);
      setFlapBehind(true);
      await wait(210);
      setLetterUp(true);
      await wait(430);
      setReady(true);
    })();
    const pending = timers.current;
    return () => {
      pending.forEach(clearTimeout);
      document.documentElement.style.overflow = "";
      previous?.focus({ preventScroll: true });
    };
  }, [wait]);

  // Letter back in, flap closed.
  const retract = useCallback(async () => {
    setReady(false);
    setLetterUp(false);
    await wait(340);
    setFlapOpen(false);
    await wait(150);
    setFlapBehind(false);
    await wait(210);
  }, [wait]);

  const close = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    await retract();
    setUp(false);
    await wait(450);
    onClose();
  }, [onClose, retract, wait]);

  async function handleSent() {
    if (busy.current) return;
    busy.current = true;
    await retract();
    setFlying(true);
    await wait(480);
    setSent(true);
    void confetti({ particleCount: 120, spread: 80, origin: { y: 0.7 }, zIndex: 100, disableForReducedMotion: true, colors: ["#f2c14e", "#fff6e0", "#ff5d8f"] });
    timers.current.push(window.setTimeout(onClose, 2800));
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && void close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close]);

  const move = (ms: number) => ({ transition: `transform ${ms}ms ${EASE}` });

  return createPortal(
    <>
      {!flying && (
        <button
          type="button"
          aria-label="Close contact form"
          onClick={() => void close()}
          className={`fixed inset-0 z-[80] cursor-default bg-night-950/70 backdrop-blur-[3px] transition-opacity duration-300 ${up ? "opacity-100" : "opacity-0"}`}
        />
      )}

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-title"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-[90] flex justify-center motion-reduce:!transition-none"
        style={{ transform: flying ? "translateY(-135vh)" : up ? "none" : "translateY(112%)", ...move(480) }}
      >
        <div
          className="pointer-events-auto relative"
          style={
            {
              "--w": "min(26rem, calc(100vw - 1.5rem))",
              "--env-h": "calc(var(--w) / 1.6)",
              width: "var(--w)",
              height: "var(--env-h)",
              perspective: "1200px",
            } as React.CSSProperties
          }
        >
          <EnvelopeBack />

          {/* Flap: rotates about its top edge, then drops behind the letter. */}
          <div
            className="absolute left-0 top-0 w-full"
            style={{
              height: "56%",
              transformOrigin: "top",
              transformStyle: "preserve-3d",
              transform: `rotateX(${flapOpen ? -180 : 0}deg)`,
              zIndex: flapBehind ? 5 : 40,
              ...move(340),
            }}
          >
            <FlapFaces />
            <Seal />
          </div>

          {/* The letter, clipped at the envelope's bottom edge and free to rise above it. */}
          <div className="pointer-events-none absolute inset-0 z-10" style={{ clipPath: "inset(-100vh -2rem 0 -2rem)" }}>
            <div
              className="pointer-events-auto absolute left-[6%] w-[88%] overflow-hidden rounded-lg bg-champagne text-night-950 shadow-[0_8px_30px_#0008]"
              style={{
                bottom: "7%",
                height: "min(calc(var(--env-h) * 0.93 + 21rem), calc(100svh - 5.5rem))",
                transform: letterUp ? "none" : "translateY(112%)",
                // Hidden below the envelope until it starts to slide out.
                visibility: flapOpen ? "visible" : "hidden",
                ...move(430),
              }}
            >
              <ContactForm ready={ready} onClose={() => void close()} onSent={() => void handleSent()} />
            </div>
          </div>

          <div className="pointer-events-none absolute inset-0 z-20">
            <EnvelopeFront />
          </div>
        </div>
      </div>

      {sent && (
        <div role="status" className="fixed bottom-8 left-1/2 z-[95] w-max max-w-[90vw] -translate-x-1/2 rounded-full bg-gold-400 px-5 py-3 text-sm font-semibold text-night-950 shadow-[0_8px_40px_#000a]">
          Sent! The Wishy Team answers fast 🍾
        </div>
      )}
    </>,
    document.body,
  );
}
