import { orderBus, orderChannel, type OrderEvent } from "@/lib/events";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const HEARTBEAT_MS = 20_000;

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const order = await prisma.order.findUnique({ where: { id }, include: { payment: true } });
  if (!order) {
    return new Response("Order not found", { status: 404 });
  }

  const encoder = new TextEncoder();
  const channel = orderChannel(id);

  const stream = new ReadableStream({
    start(controller) {
      const send = (event: OrderEvent) => {
        controller.enqueue(encoder.encode(`event: order\ndata: ${JSON.stringify(event)}\n\n`));
      };

      send({
        orderId: order.id,
        status: order.status,
        paymentStatus: order.payment?.status ?? "PENDING",
        updatedAt: order.updatedAt.toISOString(),
      });

      const onUpdate = (event: OrderEvent) => send(event);
      orderBus.on(channel, onUpdate);

      const heartbeat = setInterval(() => {
        controller.enqueue(encoder.encode(": keep-alive\n\n"));
      }, HEARTBEAT_MS);

      const close = () => {
        clearInterval(heartbeat);
        orderBus.off(channel, onUpdate);
        try {
          controller.close();
        } catch {
          // stream already closed by the client
        }
      };

      request.signal.addEventListener("abort", close);
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
