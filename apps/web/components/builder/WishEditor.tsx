"use client";

import { STYLES, styleFromLevel } from "@bestwishes/video/styles";
import { VibeSelector } from "@/components/VibeSelector";
import { SceneCards } from "./SceneCards";
import type { Item } from "./types";

interface Props {
  item: Item;
  index: number;
  /** Photos of video 1, offered as a shortcut on other videos. */
  firstItemPhotos?: Item["photos"] | null;
  consent: boolean;
  busy: boolean;
  onConsent: (v: boolean) => void;
  onChange: (patch: Partial<Item>) => void;
  onPickPhoto: (slot: 0 | 1, file: File | undefined) => void;
  onReusePhotos: () => void;
  onSubmit: () => void;
  onCancel?: () => void;
}

export function WishEditor(props: Props) {
  const { item, index, consent, busy, onChange } = props;
  const style = styleFromLevel(item.level);
  const hasPhotos = !!(item.photos[0] && item.photos[1]);
  const isUpdate = item.previewStatus !== "NONE";
  const markStale = item.previewStatus === "READY" || item.stale;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        props.onSubmit();
      }}
      className="flex flex-col gap-8"
    >
      {/* Faces */}
      <section>
        <Label className="mb-3 text-center">Your pictures</Label>
        <div className="flex flex-wrap items-center justify-center gap-4">
          {([0, 1] as const).map((slot) => (
            <label
              key={slot}
              className="group relative grid h-24 w-24 cursor-pointer place-items-center overflow-hidden rounded-full border-2 border-dashed border-white/20 bg-white/5 transition hover:scale-105 hover:border-gold-400 hover:bg-white/10 sm:h-28 sm:w-28"
            >
              {item.photoPreviews[slot] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.photoPreviews[slot]!} alt={`Face ${slot + 1}`} className="absolute inset-0 h-full w-full object-cover" />
              ) : (
                <span className="text-center text-xs text-champagne/60">
                  <span className="text-3xl">+</span>
                </span>
              )}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(e) => props.onPickPhoto(slot, e.target.files?.[0])}
              />
            </label>
          ))}
          <p className="basis-full text-center text-sm text-champagne/60">
            Clear, front-facing photos work best.
            <span className="mt-0.5 block text-[11px] opacity-80">We do not keep or store your pictures.</span>
            {index > 0 && props.firstItemPhotos?.[0] && props.firstItemPhotos[1] && !item.photos[0] && (
              <button type="button" onClick={props.onReusePhotos} className="mx-auto mt-1 block text-gold-300 hover:underline">
                Use Video 1&apos;s faces
              </button>
            )}
          </p>
        </div>
      </section>

      {/* Scene */}
      <section>
        <Label>Scene</Label>
        <SceneCards value={item.scene} onChange={(scene) => onChange({ scene, stale: markStale })} />
      </section>

      {/* Vibe */}
      <section>
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <Label className="mb-0">Vibe</Label>
          <span className="text-sm text-champagne/60">{style.tagline}</span>
        </div>
        <VibeSelector value={style.key} onChange={(key) => key !== style.key && onChange({ level: STYLES[key].level, stale: markStale })} />
      </section>

      {/* Names */}
      <section>
        <div className="grid grid-cols-2 gap-3">
          <Input label="From" value={item.fromName} onChange={(v) => onChange({ fromName: v })} placeholder="Alex & Sam" required />
          <Input label="To" value={item.toName} onChange={(v) => onChange({ toName: v })} placeholder="Grandma (optional)" />
        </div>
      </section>

      <div className="flex flex-col gap-3">
        {index === 0 && (
          <label className="flex items-start gap-2.5 text-xs text-champagne/60">
            <input type="checkbox" checked={consent} onChange={(e) => props.onConsent(e.target.checked)} className="mt-0.5 h-4 w-4 accent-gold-400" />
            I have permission to use these faces.
          </label>
        )}
        <button
          type="submit"
          disabled={busy || !hasPhotos}
          className="btn btn-primary w-full"
        >
          {busy ? "Creating your preview…" : isUpdate ? `Update preview · ${item.attemptsLeft} left` : "See my free preview"}
        </button>
        {props.onCancel && (
          <button type="button" onClick={props.onCancel} className="text-sm text-champagne/50 hover:text-champagne">
            Keep current preview
          </button>
        )}
      </div>
    </form>
  );
}

function Label({ children, className = "mb-3" }: { children: React.ReactNode; className?: string }) {
  return <p className={`${className} text-xs font-semibold uppercase tracking-[0.2em] text-champagne/50`}>{children}</p>;
}

function Input(props: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; required?: boolean }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-semibold uppercase tracking-[0.2em] text-champagne/50">{props.label}</span>
      <input
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
        placeholder={props.placeholder}
        required={props.required}
        maxLength={40}
        className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-base text-champagne placeholder:text-champagne/30 focus:border-gold-400/70 focus:outline-none"
      />
    </label>
  );
}
