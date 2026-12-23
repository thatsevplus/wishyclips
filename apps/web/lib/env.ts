export const APP_URL = (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/$/, "");

/** How long videos and share links stay available. */
export const LINK_TTL_DAYS = 30;

/** Replicate and Higgsfield can only call us back on a public https URL. */
export const WEBHOOKS_ENABLED = APP_URL.startsWith("https://");
export const REPLICATE_WEBHOOK_URL = WEBHOOKS_ENABLED ? `${APP_URL}/api/webhooks/replicate` : undefined;
export const HIGGSFIELD_WEBHOOK_URL = WEBHOOKS_ENABLED ? `${APP_URL}/api/webhooks/higgsfield` : undefined;

/** New draft wishes (free previews) per IP per hour. */
export const PREVIEW_LIMIT_PER_HOUR = Number(process.env.PREVIEW_LIMIT_PER_HOUR ?? 12);
/** Regenerations allowed per wish. */
export const MAX_PREVIEW_ATTEMPTS = Number(process.env.MAX_PREVIEW_ATTEMPTS ?? 4);

/** Local testing only: skip Stripe and mark orders paid immediately. */
export const SKIP_PAYMENT =
  process.env.NODE_ENV !== "production" &&
  process.env.DEV_SKIP_PAYMENT === "true" &&
  /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(APP_URL);

export function wishUrl(slug: string) {
  return `${APP_URL}/w/${slug}`;
}
