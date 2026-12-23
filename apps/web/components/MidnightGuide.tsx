"use client";

import { useEffect, useState } from "react";
import { newYearMidnight } from "@bestwishes/shared";
import type { OrderView } from "@/lib/orders";
import { WhatsAppIcon } from "./icons/WhatsAppIcon";

const zones = (() => {
  try {
    return Intl.supportedValuesOf("timeZone");
  } catch {
    return ["UTC"];
  }
})();

const STEPS = [
  "Tap Send on WhatsApp under your video and choose who it's for.",
  "Press and hold the send button, then pick Schedule.",
  "Set January 1 at 00:00 and you're done. It goes out from your number.",
];

/** How to send at midnight yourself, plus the two reminder emails. Render in the browser only. */
export function MidnightGuide({ orderId, reminders }: { orderId: string; reminders: OrderView["reminders"] }) {
  const [timezone, setTimezone] = useState(reminders.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone);
  const [enabled, setEnabled] = useState(reminders.enabled);
  const midnight = newYearMidnight(timezone);
  const left = midnight.getTime() - Date.now();

  const save = (body: { timezone?: string; reminders?: boolean }) =>
    fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).catch(() => {});

  // Orders without a timezone yet get the browser's.
  useEffect(() => {
    if (!reminders.timezone) void save({ timezone });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Only around New Year: nothing to schedule once it has passed.
  if (left < 0 || left > 40 * 24 * 60 * 60 * 1000) return null;

  const time = (before: number) =>
    new Intl.DateTimeFormat("en-US", { timeZone: timezone, hour: "numeric", minute: "2-digit" }).format(
      new Date(midnight.getTime() - before * 60 * 1000),
    );

  return (
    <section className="glass w-full max-w-xl rounded-3xl p-5">
      <h2 className="flex items-center gap-3 font-display text-xl font-bold">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#25D366] text-white">
          <WhatsAppIcon className="h-5 w-5" />
        </span>
        Send it at midnight
      </h2>
      <ol className="mt-4 flex flex-col gap-2 text-sm text-champagne/75">
        {STEPS.map((step, i) => (
          <li key={step} className="flex gap-3">
            <span className="font-bold text-gold-300">{i + 1}</span>
            {step}
          </li>
        ))}
      </ol>
      <p className="mt-3 text-xs text-champagne/50">
        WhatsApp is still rolling out scheduling. If you don&apos;t see it, use our reminders.
      </p>

      <label className="mt-4 flex items-start gap-2.5 text-sm">
        <input
          type="checkbox"
          checked={enabled}
          onChange={(e) => {
            setEnabled(e.target.checked);
            void save({ reminders: e.target.checked });
          }}
          className="mt-0.5 h-4 w-4 accent-gold-400"
        />
        <span>
          Email me on December 31 at {time(120)} and {time(10)}, with the link and a WhatsApp button.
        </span>
      </label>
      <select
        value={timezone}
        onChange={(e) => {
          setTimezone(e.target.value);
          void save({ timezone: e.target.value });
        }}
        aria-label="Your timezone"
        className="glass mt-3 w-full rounded-xl bg-night-900 px-3 py-2.5 text-sm text-champagne focus:border-gold-400/70 focus:outline-none"
      >
        {(zones.includes(timezone) ? zones : [timezone, ...zones]).map((tz) => (
          <option key={tz} value={tz}>
            {tz.replace(/_/g, " ")}
          </option>
        ))}
      </select>
    </section>
  );
}
