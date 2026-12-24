"use client";

import { useState } from "react";

/** The one free redo of a finished video. */
export function RedoButton({ orderId, slug, onStarted }: { orderId: string; slug: string; onStarted: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function redo() {
    if (!window.confirm("Use your free redo? The new video replaces this one, so download it first if you like it.")) return;
    setBusy(true);
    setError(null);
    const res = await fetch(`/api/wishes/${slug}/redo`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId }),
    }).catch(() => null);
    if (res?.ok) return onStarted();
    const data = (await res?.json().catch(() => null)) as { error?: string } | null;
    setError(data?.error ?? "Could not start the redo. Try again.");
    setBusy(false);
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={redo}
        disabled={busy}
        className="self-center text-xs text-champagne/55 underline-offset-4 hover:text-gold-300 hover:underline disabled:opacity-60"
      >
        {busy ? "Starting your redo…" : "↻ Free redo"}
      </button>
      {error && <p className="text-center text-xs text-rose-100">{error}</p>}
    </div>
  );
}
