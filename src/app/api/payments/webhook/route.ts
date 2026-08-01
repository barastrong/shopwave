import { NextResponse } from "next/server";
import { SIGNATURE_HEADER, paymentGateway } from "@/lib/payments/mock-gateway";
import { applyPaymentStatus } from "@/lib/orders";

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get(SIGNATURE_HEADER);

  if (!paymentGateway.verifySignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  let event;
  try {
    event = paymentGateway.parseWebhook(rawBody);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Invalid payload" },
      { status: 400 },
    );
  }

  const result = await applyPaymentStatus(event.providerRef, event.status, event.occurredAt);
  if (!result) {
    return NextResponse.json({ error: "Unknown payment reference" }, { status: 404 });
  }

  return NextResponse.json({ received: true, orderId: result.orderId, status: result.status });
}
