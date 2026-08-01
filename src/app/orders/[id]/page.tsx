import Link from "next/link";
import { notFound } from "next/navigation";
import { getOrderWithDetails } from "@/lib/orders";
import { formatIDR } from "@/lib/money";
import { OrderStatusLive } from "@/components/order-status-live";

export const dynamic = "force-dynamic";

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await getOrderWithDetails(id);
  if (!order) notFound();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Order status</h1>
        <p className="mt-1 font-mono text-sm text-slate-500">{order.id}</p>
      </div>

      <OrderStatusLive
        orderId={order.id}
        initialStatus={order.status}
        initialPaymentStatus={order.payment?.status ?? "PENDING"}
      />

      <div className="rounded-xl border border-slate-200 bg-white">
        <ul className="divide-y divide-slate-200">
          {order.items.map((item) => (
            <li key={item.id} className="flex items-center justify-between p-4 text-sm">
              <span className="text-slate-900">
                {item.product.name} × {item.quantity}
              </span>
              <span className="font-medium text-slate-900">
                {formatIDR(item.unitPriceCents * item.quantity)}
              </span>
            </li>
          ))}
        </ul>
        <div className="flex items-center justify-between border-t border-slate-200 p-4">
          <span className="text-sm text-slate-600">Total</span>
          <span className="text-lg font-semibold text-slate-900">
            {formatIDR(order.totalCents)}
          </span>
        </div>
      </div>

      {order.payment && order.payment.status === "PENDING" && (
        <Link
          href={order.payment.redirectUrl}
          className="block rounded-lg bg-indigo-600 px-4 py-3 text-center text-sm font-medium text-white hover:bg-indigo-500"
        >
          Back to payment page
        </Link>
      )}
      <Link href="/" className="block text-center text-sm text-indigo-600">
        Continue shopping
      </Link>
    </div>
  );
}
