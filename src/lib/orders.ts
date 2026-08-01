import { prisma } from "@/lib/prisma";
import { publishOrderEvent } from "@/lib/events";
import type { PaymentStatus } from "@/lib/payments/types";

const ORDER_STATUS_BY_PAYMENT: Record<PaymentStatus, string> = {
  PENDING: "AWAITING_PAYMENT",
  PAID: "PAID",
  FAILED: "PAYMENT_FAILED",
  EXPIRED: "EXPIRED",
};

export async function applyPaymentStatus(
  providerRef: string,
  status: PaymentStatus,
  occurredAt: Date,
) {
  const payment = await prisma.payment.findUnique({ where: { providerRef } });
  if (!payment) return null;
  if (payment.status === status) {
    return { orderId: payment.orderId, status: ORDER_STATUS_BY_PAYMENT[status], changed: false };
  }
  if (payment.status === "PAID") {
    return { orderId: payment.orderId, status: "PAID", changed: false };
  }

  const orderStatus = ORDER_STATUS_BY_PAYMENT[status];
  const [, order] = await prisma.$transaction([
    prisma.payment.update({
      where: { id: payment.id },
      data: { status, paidAt: status === "PAID" ? occurredAt : null },
    }),
    prisma.order.update({ where: { id: payment.orderId }, data: { status: orderStatus } }),
  ]);

  if (status === "FAILED" || status === "EXPIRED") {
    await restoreStock(payment.orderId);
  }

  publishOrderEvent({
    orderId: order.id,
    status: order.status,
    paymentStatus: status,
    updatedAt: order.updatedAt.toISOString(),
  });

  return { orderId: order.id, status: order.status, changed: true };
}

async function restoreStock(orderId: string) {
  const items = await prisma.orderItem.findMany({ where: { orderId } });
  await prisma.$transaction(
    items.map((item) =>
      prisma.product.update({
        where: { id: item.productId },
        data: { stock: { increment: item.quantity } },
      }),
    ),
  );
}

export function getOrderWithDetails(orderId: string) {
  return prisma.order.findUnique({
    where: { id: orderId },
    include: { items: { include: { product: true } }, payment: true },
  });
}
