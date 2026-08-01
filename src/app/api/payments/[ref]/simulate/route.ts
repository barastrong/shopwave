import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { SIGNATURE_HEADER, signPayload } from "@/lib/payments/mock-gateway";

const simulateSchema = z.object({
  outcome: z.enum(["PAID", "FAILED", "EXPIRED"]),
  delayMs: z.number().int().min(0).max(15_000).default(2_500),
});

/**
 * Only exists for the mock gateway: it makes the sandbox checkout page call the
 * public webhook exactly like a real provider would, signature included and
 * delivered asynchronously after the shopper is redirected back to the store.
 */
export async function POST(request: Request, context: { params: Promise<{ ref: string }> }) {
  const { ref } = await context.params;
  const parsed = simulateSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid simulation request" }, { status: 400 });
  }

  const payment = await prisma.payment.findUnique({ where: { providerRef: ref } });
  if (!payment) {
    return NextResponse.json({ error: "Unknown payment reference" }, { status: 404 });
  }

  const rawBody = JSON.stringify({
    providerRef: ref,
    status: parsed.data.outcome,
    occurredAt: new Date().toISOString(),
  });
  const webhookUrl = new URL("/api/payments/webhook", request.url);

  setTimeout(() => {
    void fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json", [SIGNATURE_HEADER]: signPayload(rawBody) },
      body: rawBody,
    }).catch((error) => console.error("mock webhook delivery failed", error));
  }, parsed.data.delayMs);

  return NextResponse.json(
    { scheduled: true, orderId: payment.orderId, deliverInMs: parsed.data.delayMs },
    { status: 202 },
  );
}
