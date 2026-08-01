export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "EXPIRED";

export type ChargeRequest = {
  orderId: string;
  amountCents: number;
  customerName: string;
  customerEmail: string;
};

export type ChargeResult = {
  provider: string;
  providerRef: string;
  redirectUrl: string;
  expiresAt: Date;
};

export type WebhookEvent = {
  providerRef: string;
  status: PaymentStatus;
  occurredAt: Date;
};

export interface PaymentGateway {
  readonly name: string;
  createCharge(request: ChargeRequest): Promise<ChargeResult>;
  verifySignature(rawBody: string, signature: string | null): boolean;
  parseWebhook(rawBody: string): WebhookEvent;
}
