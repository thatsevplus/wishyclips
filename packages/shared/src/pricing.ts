// ⚙️ Edit prices here — used by the UI and by Stripe Checkout.

export const BUNDLE_KEYS = ["ONE", "THREE"] as const;
export type BundleKey = (typeof BUNDLE_KEYS)[number];

export interface BundleDefinition {
  key: BundleKey;
  count: 1 | 3;
  label: string;
  priceCents: number;
  badge?: string;
}

export const BUNDLES: Record<BundleKey, BundleDefinition> = {
  ONE: { key: "ONE", count: 1, label: "1 video", priceCents: 1490 },
  THREE: { key: "THREE", count: 3, label: "3 videos", priceCents: 2980, badge: "Buy 2, get 1 free" },
};

export const BUNDLE_LIST = BUNDLE_KEYS.map((k) => BUNDLES[k]);

export const MAX_VIDEOS = 3;

export function formatPrice(cents: number, currency = "usd") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}
