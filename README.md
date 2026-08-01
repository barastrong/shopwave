# ShopWave

E-commerce storefront demo with a pluggable payment gateway and realtime order status.

- **Stack**: Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Prisma + SQLite · Zod
- **Payments**: mock gateway behind a `PaymentGateway` interface, HMAC-signed webhooks
- **Realtime**: server-sent events push order/payment status changes to the browser

## Getting started

```bash
npm install
cp .env.example .env
npm run db:push
npm run db:seed
npm run dev
```

Open http://localhost:3000.

## Flow

1. `/` — catalog, add products to the cart (cart lives in `localStorage`)
2. `/checkout` — `POST /api/orders` validates the cart, reserves stock, creates an order plus a
   gateway charge, and returns the gateway `redirectUrl`
3. `/pay/[ref]` — mock hosted checkout page; picking an outcome schedules a signed webhook
4. `/orders/[id]` — subscribes to `GET /api/orders/[id]/stream` (SSE) and flips from
   *Waiting for payment* to the settled status when the webhook lands, without a refresh

Failed and expired payments release the reserved stock.

## Swapping in a real gateway

`src/lib/payments/types.ts` defines the contract:

```ts
interface PaymentGateway {
  createCharge(request: ChargeRequest): Promise<ChargeResult>;
  verifySignature(rawBody: string, signature: string | null): boolean;
  parseWebhook(rawBody: string): WebhookEvent;
}
```

Implement it for Midtrans / Stripe / Xendit, export the instance as `paymentGateway`, and point the
provider's webhook at `POST /api/payments/webhook`. Nothing else in the app touches the provider.
`src/app/api/payments/[ref]/simulate` and `/pay/[ref]` exist only for the mock provider and can be
deleted once a real one is wired up.

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` | `prisma generate` + production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run db:push` | Sync the Prisma schema to SQLite |
| `npm run db:seed` | Load the demo catalog |
| `npm run db:reset` | Reset the database and reseed |

## Environment

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | Prisma connection string (`file:./dev.db`) |
| `PAYMENT_WEBHOOK_SECRET` | Shared secret used to sign and verify webhook payloads |
