import { NextResponse } from "next/server";
import { getOrderWithDetails } from "@/lib/orders";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const order = await getOrderWithDetails(id);
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }
  return NextResponse.json({
    id: order.id,
    status: order.status,
    totalCents: order.totalCents,
    paymentStatus: order.payment?.status ?? "PENDING",
    updatedAt: order.updatedAt.toISOString(),
  });
}
