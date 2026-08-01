import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import type {
  ChargeRequest,
  ChargeResult,
  PaymentGateway,
  PaymentStatus,
  WebhookEvent,
} from "./types";

export const SIGNATURE_HEADER = "x-payment-signature";
const CHARGE_TTL_MS = 15 * 60 * 1000;
const VALID_STATUSES: PaymentStatus[] = ["PENDING", "PAID", "FAILED", "EXPIRED"];

export function paymentSecret(): string {
  return process.env.PAYMENT_WEBHOOK_SECRET ?? "dev-mock-gateway-secret";
}

export function signPayload(rawBody: string): string {
  return createHmac("sha256", paymentSecret()).update(rawBody).digest("hex");
}

/**
 * Stand-in for a hosted checkout provider (Midtrans/Stripe/Xendit). It issues a
 * reference plus a redirect URL and later calls back into the webhook endpoint
 * with an HMAC signed payload, mirroring the real integration contract.
 */
export class MockPaymentGateway implements PaymentGateway {
  readonly name = "mock";

  async createCharge(request: ChargeRequest): Promise<ChargeResult> {
    const providerRef = `mock_${request.orderId.slice(-6)}_${randomBytes(6).toString("hex")}`;
    return {
      provider: this.name,
      providerRef,
      redirectUrl: `/pay/${providerRef}`,
      expiresAt: new Date(Date.now() + CHARGE_TTL_MS),
    };
  }

  verifySignature(rawBody: string, signature: string | null): boolean {
    if (!signature) return false;
    const expected = Buffer.from(signPayload(rawBody));
    const received = Buffer.from(signature);
    if (expected.length !== received.length) return false;
    return timingSafeEqual(expected, received);
  }

  parseWebhook(rawBody: string): WebhookEvent {
    const payload = JSON.parse(rawBody) as {
      providerRef?: unknown;
      status?: unknown;
      occurredAt?: unknown;
    };
    const providerRef = payload.providerRef;
    const status = payload.status;
    if (typeof providerRef !== "string" || typeof status !== "string") {
      throw new Error("Malformed webhook payload");
    }
    if (!VALID_STATUSES.includes(status as PaymentStatus)) {
      throw new Error(`Unsupported payment status: ${status}`);
    }
    const occurredAt =
      typeof payload.occurredAt === "string" ? new Date(payload.occurredAt) : new Date();
    return { providerRef, status: status as PaymentStatus, occurredAt };
  }
}

export const paymentGateway: PaymentGateway = new MockPaymentGateway();
