"use client";

import { useEffect, useState } from "react";
import { newYearMidnight } from "@bestwishes/shared";
import type { OrderView } from "@/lib/orders";
import { SwipeToggle } from "./SwipeToggle";
import { TimeZonePicker } from "./TimeZonePicker";
import { WhatsAppIcon } from "./icons/WhatsAppIcon";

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

      <p className="mt-4 text-sm text-champagne/75">
        Get an email on December 31 at {time(120)} and {time(10)}, with the link and a WhatsApp button.
      </p>
      <div className="mt-3">
        <SwipeToggle
          on={enabled}
          label="Swipe to remind me"
          onLabel="Reminders on"
          onChange={(on) => {
            setEnabled(on);
            void save({ reminders: on });
          }}
        />
      </div>
      <div className="mt-3">
        <TimeZonePicker
          value={timezone}
          onChange={(tz) => {
            setTimezone(tz);
            void save({ timezone: tz });
          }}
        />
      </div>
    </section>
  );
}
