import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { paymentGateway } from "@/lib/payments/mock-gateway";

const checkoutSchema = z.object({
  customerName: z.string().trim().min(2).max(80),
  customerEmail: z.email(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().min(1).max(20),
      }),
    )
    .min(1),
});

export async function POST(request: Request) {
  const parsed = checkoutSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid checkout payload", issues: z.treeifyError(parsed.error) },
      { status: 400 },
    );
  }
  const { customerName, customerEmail, items } = parsed.data;

  const products = await prisma.product.findMany({
    where: { id: { in: items.map((item) => item.productId) } },
  });
  if (products.length !== items.length) {
    return NextResponse.json({ error: "One or more products no longer exist" }, { status: 404 });
  }

  const lines = items.map((item) => {
    const product = products.find((candidate) => candidate.id === item.productId)!;
    return { product, quantity: item.quantity };
  });

  const outOfStock = lines.find((line) => line.product.stock < line.quantity);
  if (outOfStock) {
    return NextResponse.json(
      { error: `Insufficient stock for ${outOfStock.product.name}` },
      { status: 409 },
    );
  }

  const totalCents = lines.reduce(
    (total, line) => total + line.product.priceCents * line.quantity,
    0,
  );

  const order = await prisma.$transaction(async (tx) => {
    const created = await tx.order.create({
      data: {
        customerName,
        customerEmail,
        totalCents,
        status: "AWAITING_PAYMENT",
        items: {
          create: lines.map((line) => ({
            productId: line.product.id,
            quantity: line.quantity,
            unitPriceCents: line.product.priceCents,
          })),
        },
      },
    });
    for (const line of lines) {
      await tx.product.update({
        where: { id: line.product.id },
        data: { stock: { decrement: line.quantity } },
      });
    }
    return created;
  });

  const charge = await paymentGateway.createCharge({
    orderId: order.id,
    amountCents: totalCents,
    customerName,
    customerEmail,
  });

  await prisma.payment.create({
    data: {
      orderId: order.id,
      provider: charge.provider,
      providerRef: charge.providerRef,
      amountCents: totalCents,
      redirectUrl: charge.redirectUrl,
      expiresAt: charge.expiresAt,
    },
  });

  return NextResponse.json(
    { orderId: order.id, totalCents, redirectUrl: charge.redirectUrl },
    { status: 201 },
  );
}
