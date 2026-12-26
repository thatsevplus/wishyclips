# wishyclips

**Forget boring messages.** Wish New Year to your loved ones with funny videos.

Upload two faces, pick one of 5 firework scenes and a vibe from *Unhinged* 🤪 to
*Corporate* 💼, check a **free still preview**, then pay for 1 or 3
personalized 5-second videos. Share them by link and send them yourself at midnight, with email reminders.

## Monorepo layout

```
apps/web                      Next.js 16 (App Router), landing page = the app
  app/page.tsx                Hero (vibe carousel), countdown, Builder
  app/order/[id]/             After payment: progress + share sheets
  app/w/[slug]/               Public share page (og:video + dynamic OG image)
  app/api/wishes/             POST draft + free preview · GET/PATCH /:slug
  app/api/checkout/           Validates cart + add-ons → Stripe Checkout
  app/api/orders/[id]/        Order status (all videos)
  app/api/webhooks/higgsfield Preview and video completions (state re-read from Higgsfield)
  app/api/webhooks/stripe     checkout.session.completed → start videos
  app/api/cron/deliver        midnight reminder emails + purge old drafts
  components/builder/         Builder, WishEditor, PreviewCard, OrderPanel
  public/demo/                ← one example per vibe (.jpg); add goofy.mp4 etc. to play clips
packages/db                   Prisma 7 + Neon adapter (Order, Wish)
packages/video                Seedream preview + Kling 4.5 video (both on Higgsfield), scenes, styles, prompts
packages/shared               Client-safe pricing, New Year timezone math, phone validation
```

## Flow

1. **Draft + free preview.** Photos are downscaled in the browser, sent to `POST /api/wishes` and passed
   straight to **Seedream 5.0 Pro** (on Higgsfield). **Face photos are never stored.** The 9:16 still is shown with a watermark.
2. **Bundle.** 1 or 3 videos, each personalized in its own tab.
3. **Checkout.** Every video needs an up-to-date preview. Then Stripe Checkout.
4. **Paid.** **Kling 4.5** (Higgsfield) animates the approved still, with sound and the two people cheering "Happy New Year!"; ffmpeg trims it to 5s and stamps "Happy New Year".
5. **Done.** The MP4 is stored, and once every video is finished **Resend** emails the `/w/:slug` links.
6. **Cron** (every minute): reminder emails 2h and 10min before the buyer's midnight, email retries, unpaid drafts purged after 48h,
   videos and links deleted after **30 days**.

## Storage

| | Where previews and videos go |
| --- | --- |
| `BLOB_READ_WRITE_TOKEN` set | Vercel Blob (use this on Vercel) |
| no token, `pnpm dev` | `apps/web/.local-storage`, served by `/api/files/...` |
| no token, production | previews are refused |

Locally, email links point to `localhost`, so they only open on your machine.

Prices live in `packages/shared/src/pricing.ts`. $14.90 a video, buy 2 get 1 free (3 for $29.80).

## Setup

```powershell
pnpm install
pnpm db:deploy           # apply migrations to Neon
pnpm dev                 # http://localhost:3000
```

Put secrets in the root `.env.local` (see `.env.example`). For local testing without
Stripe, set `DEV_SKIP_PAYMENT=true`, which only works outside production.
Webhooks need https: locally the app polls Higgsfield instead. Use a tunnel and
`stripe listen --forward-to localhost:3000/api/webhooks/stripe` to test them.

## Sharing

`components/ShareSheet.tsx` uses the Web Share API, which shares the MP4 file itself
when the device allows it, with deep-link fallbacks for WhatsApp, Messages, Telegram,
Messenger and email, plus copy link and download.
