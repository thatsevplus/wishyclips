"use client";

import { useCallback, useEffect, useState } from "react";
import { BUNDLES, formatPrice, toLettering, type BundleKey } from "@bestwishes/shared";
import { SCENE_DEFS } from "@bestwishes/video/scenes";
import { STYLES, styleFromLevel } from "@bestwishes/video/styles";
import type { SceneKey } from "@bestwishes/video/scenes";
import { downscaleImage } from "@/lib/image";
import { DotPulse } from "@/components/DotPulse";
import { LetteringPicker } from "./LetteringPicker";
import { BundlePicker } from "./OrderPanel";
import { PreviewCard } from "./PreviewCard";
import { Reassurance } from "./Reassurance";
import { browserTimeZone, newItem, type Item, type WishResponse } from "./types";
import { WishEditor } from "./WishEditor";

export const CART_STORAGE_KEY = "wishyclips:cart:v2";
const STORAGE_KEY = CART_STORAGE_KEY;

interface Saved {
  orderId: string | null;
  bundle: BundleKey;
  consent: boolean;
  items: Omit<Item, "photos" | "photoPreviews">[];
}

function fromResponse(w: WishResponse): Partial<Item> {
  return {
    slug: w.slug,
    previewStatus: w.previewStatus,
    previewUrl: w.previewUrl,
    attemptsLeft: w.previewAttemptsLeft,
  };
}

export function Builder({ initialScene }: { initialScene?: SceneKey }) {
  const [orderId, setOrderId] = useState<string | null>(null);
  const [bundle, setBundle] = useState<BundleKey>("ONE");
  const [items, setItems] = useState<Item[]>(() => [newItem(initialScene ? { scene: initialScene } : {})]);
  const [active, setActive] = useState(0);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // State (not a ref) so the first save sees the restored cart, not the initial one.
  const [hydrated, setHydrated] = useState(false);

  const count = BUNDLES[bundle].count;
  const visible = items.slice(0, count);
  const item = visible[active] ?? visible[0]!;

  const update = useCallback((index: number, patch: Partial<Item>) => {
    setItems((list) => list.map((it, i) => (i === index ? { ...it, ...patch } : it)));
  }, []);

  // ─── Persistence (survives refresh & Stripe cancel) ────────────────────
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as Saved;
        setOrderId(saved.orderId);
        // A cart saved with a bundle we no longer sell falls back to one video.
        setBundle(saved.bundle in BUNDLES ? saved.bundle : "ONE");
        setConsent(saved.consent);
        if (saved.items.length) {
          setItems(saved.items.map((s) => ({ ...s, lettering: toLettering(s.lettering), photos: [null, null], photoPreviews: [null, null] })));
          // Re-sync with the server (drafts may have finished or expired).
          saved.items.forEach((s, i) => {
            if (!s.slug) return;
            fetch(`/api/wishes/${s.slug}`, { cache: "no-store" })
              .then(async (r) => {
                if (r.status === 404) return update(i, newItem({ key: s.key, fromName: s.fromName }));
                if (!r.ok) return;
                const { wish } = (await r.json()) as { wish: WishResponse };
                if (wish.status !== "DRAFT") return localStorage.removeItem(STORAGE_KEY);
                update(i, fromResponse(wish));
              })
              .catch(() => {});
          });
        }
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
    setHydrated(true);
  }, [update]);

  useEffect(() => {
    if (!hydrated) return;
    const saved: Saved = {
      orderId,
      bundle,
      consent,
      items: items.map(({ photos: _p, photoPreviews: _pp, ...rest }) => rest),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  }, [hydrated, orderId, bundle, consent, items]);

  // ─── Poll previews that are being generated ────────────────────────────
  const previewing = items.some((i) => i.previewStatus === "PROCESSING");
  const processingSlugs = items.filter((i) => i.previewStatus === "PROCESSING" && i.slug).map((i) => i.slug!).join(",");
  useEffect(() => {
    if (!processingSlugs) return;
    const id = setInterval(() => {
      processingSlugs.split(",").forEach(async (slug) => {
        const res = await fetch(`/api/wishes/${slug}`, { cache: "no-store" });
        if (!res.ok) return;
        const { wish } = (await res.json()) as { wish: WishResponse };
        setItems((list) => list.map((it) => (it.slug === slug ? { ...it, ...fromResponse(wish) } : it)));
      });
    }, 3000);
    return () => clearInterval(id);
  }, [processingSlugs]);

  // ─── Actions ───────────────────────────────────────────────────────────
  function chooseBundle(next: BundleKey) {
    setBundle(next);
    setError(null);
    const needed = BUNDLES[next].count;
    setItems((list) => {
      if (list.length >= needed) return list;
      const first = list[0]!;
      const extra = Array.from({ length: needed - list.length }, () =>
        newItem({ fromName: first.fromName, level: first.level, lettering: first.lettering }),
      );
      return [...list, ...extra];
    });
    if (active >= needed) setActive(0);
  }

  async function pickPhoto(slot: 0 | 1, file: File | undefined) {
    if (!file) return;
    setError(null);
    try {
      const small = await downscaleImage(file);
      const url = URL.createObjectURL(small);
      const photos = [...item.photos] as Item["photos"];
      const previews = [...item.photoPreviews] as Item["photoPreviews"];
      photos[slot] = small;
      previews[slot] = url;
      update(active, { photos, photoPreviews: previews, stale: item.previewStatus === "READY" || item.stale });
    } catch {
      setError("We couldn't read that photo. Try a JPEG or PNG.");
    }
  }

  function reusePhotos() {
    const first = items[0]!;
    update(active, { photos: [...first.photos], photoPreviews: [...first.photoPreviews], stale: item.previewStatus === "READY" });
  }

  async function generatePreview() {
    setError(null);
    const it = item;
    const hasNew = !!(it.photos[0] && it.photos[1]);
    if (!hasNew) return setError("Add two pictures, one for each star of the show.");
    if (!it.fromName.trim()) return setError("Who is this wish from?");
    if (!consent) return setError("Please confirm you're allowed to use these photos (see Video 1).");

    const body = new FormData();
    body.set("photo1", it.photos[0]!);
    body.set("photo2", it.photos[1]!);
    if (orderId) body.set("orderId", orderId);
    if (it.slug) body.set("slug", it.slug);
    body.set("position", String(active + 1));
    body.set("scene", it.scene);
    body.set("style", styleFromLevel(it.level).key);
    body.set("fromName", it.fromName);
    body.set("toName", it.toName);
    body.set("message", it.message);
    body.set("consent", String(consent));

    setBusy(true);
    try {
      const res = await fetch("/api/wishes", { method: "POST", body });
      const data = (await res.json()) as { wish?: WishResponse; orderId?: string; error?: string };
      if (data.orderId) setOrderId(data.orderId);
      if (data.wish) update(active, { ...fromResponse(data.wish), editing: false, stale: false });
      if (!res.ok) throw new Error(data.error ?? "Something went wrong");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function tryAnother() {
    if (item.photos[0] && item.photos[1]) return void generatePreview();
    // Photos are gone after a reload (we never store them): ask for them again.
    update(active, { editing: true });
    setError("Add your two photos again to try another one. We do not keep or store your pictures.");
  }

  async function saveText(index: number) {
    const it = items[index];
    if (!it?.slug) return;
    await fetch(`/api/wishes/${it.slug}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fromName: it.fromName || undefined, toName: it.toName || null, message: it.message || null, lettering: it.lettering }),
    }).catch(() => {});
  }

  async function checkout() {
    setError(null);
    const notReady = visible.findIndex((i) => i.previewStatus !== "READY" || i.stale);
    if (notReady !== -1) {
      setActive(notReady);
      return setError(`Video ${notReady + 1} needs an up-to-date free preview first.`);
    }
    setPaying(true);
    try {
      await Promise.all(visible.map((_, i) => saveText(i)));
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId,
          bundle,
          // Given by clicking Pay: the notice under the button says so.
          acceptTerms: true,
          items: visible.map((i) => ({ slug: i.slug })),
          timezone: browserTimeZone(),
        }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error ?? "Checkout failed");
      window.location.href = data.url;
    } catch (err) {
      setError((err as Error).message);
      setPaying(false);
    }
  }

  // ─── Render ────────────────────────────────────────────────────────────
  const total = BUNDLES[bundle].priceCents;
  const allReady = visible.every((i) => i.previewStatus === "READY" && !i.stale);
  const showEditor = item.editing || item.previewStatus === "NONE" || item.previewStatus === "FAILED";
  const style = styleFromLevel(item.level);

  return (
    <div className="glass w-full rounded-3xl p-5 shadow-[0_30px_120px_-20px_#000] sm:p-8">
      {count > 1 && (
        <div className="-mx-5 mb-6 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0" role="tablist">
          {visible.map((it, i) => (
            <button
              key={it.key}
              role="tab"
              aria-selected={i === active}
              onClick={() => setActive(i)}
              className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ${
                i === active ? "bg-gold-400 text-night-950" : "glass hover:bg-white/10"
              }`}
            >
              Video {i + 1}
              {it.previewStatus === "READY" && !it.stale ? <span>✓</span> : it.previewStatus === "PROCESSING" ? <span className="animate-pulse">•</span> : null}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-10">
        <div className="order-2 flex flex-col gap-6 lg:order-1">
          {showEditor ? (
            <WishEditor
              key={item.key}
              item={item}
              index={active}
              firstItemPhotos={items[0]?.photos}
              consent={consent}
              busy={busy || item.previewStatus === "PROCESSING"}
              onConsent={setConsent}
              onChange={(patch) => update(active, patch)}
              onPickPhoto={pickPhoto}
              onReusePhotos={reusePhotos}
              onSubmit={generatePreview}
              onCancel={item.previewStatus === "READY" && !item.stale ? () => update(active, { editing: false }) : undefined}
            />
          ) : (
            <>
              <div>
                <h2 className="font-display text-3xl font-bold">Free preview</h2>
                <p className="mt-2 text-xs text-champagne/55">🔒 We do not keep or store your pictures.</p>
              </div>

              {item.previewStatus === "READY" && (
                <LetteringPicker value={item.lettering} scene={item.scene} onChange={(lettering) => update(active, { lettering })} />
              )}

              <BundlePicker value={bundle} onChange={chooseBundle} />

              <div className="flex flex-col gap-3">
                <button onClick={checkout} disabled={paying || previewing} aria-busy={previewing} style={previewing ? { opacity: 1 } : undefined} className="btn btn-primary w-full">
                  {previewing ? (
                    <DotPulse label="Creating your preview" />
                  ) : paying
                    ? "Opening secure checkout…"
                    : allReady
                      ? `Bring my ${count > 1 ? `${count} wishes` : "wish"} to life · ${formatPrice(total)}`
                      : `Personalize ${count > 1 ? `all ${count} videos` : "your video"} to continue`}
                </button>
                <p className="text-center text-xs text-champagne/50">
                  By paying you accept our{" "}
                  <a href="/terms" target="_blank" className="underline hover:text-champagne">
                    Terms
                  </a>
                  .
                </p>
                <Reassurance />
              </div>

              <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 px-4 py-3 text-sm">
                <span className="text-champagne/70">
                  {count > 1 ? `Video ${active + 1}: ` : ""}
                  {SCENE_DEFS[item.scene].emoji} {SCENE_DEFS[item.scene].label} · {STYLES[style.key].emoji} {style.label}
                </span>
                <button onClick={() => update(active, { editing: true })} className="font-semibold text-gold-300 hover:text-gold-200">
                  Edit
                </button>
              </div>
            </>
          )}

          {error && <p className="rounded-xl bg-rose-glow/15 px-4 py-3 text-sm text-rose-100">{error}</p>}
        </div>

        {/* Mobile: the big preview only appears once there is something to show. */}
        <div className={`order-1 lg:order-2 ${item.previewStatus === "NONE" ? "hidden lg:block" : ""}`}>
          <div className="mx-auto max-w-[280px] lg:sticky lg:top-6 lg:max-w-none">
            <PreviewCard status={item.previewStatus} url={item.previewUrl} scene={item.scene} stale={item.stale} lettering={item.lettering} />
            {!showEditor && (
              <button
                type="button"
                onClick={tryAnother}
                disabled={busy || item.previewStatus === "PROCESSING" || item.attemptsLeft === 0}
                className="btn btn-ghost mt-4 w-full"
              >
                {item.attemptsLeft === 0 ? "No free retries left" : `↻ Try another · ${item.attemptsLeft} left`}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
