"use client";

import { useEffect, useState } from "react";

type Props = {
  orderId: string;
  initialStatus: string;
  initialPaymentStatus: string;
};

const STATUS_STYLES: Record<string, string> = {
  AWAITING_PAYMENT: "bg-amber-100 text-amber-800",
  PAID: "bg-emerald-100 text-emerald-800",
  PAYMENT_FAILED: "bg-red-100 text-red-800",
  EXPIRED: "bg-slate-200 text-slate-700",
};

const STATUS_LABELS: Record<string, string> = {
  AWAITING_PAYMENT: "Waiting for payment",
  PAID: "Payment received",
  PAYMENT_FAILED: "Payment failed",
  EXPIRED: "Payment expired",
};

export function OrderStatusLive({ orderId, initialStatus, initialPaymentStatus }: Props) {
  const [status, setStatus] = useState(initialStatus);
  const [paymentStatus, setPaymentStatus] = useState(initialPaymentStatus);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const source = new EventSource(`/api/orders/${orderId}/stream`);
    source.onopen = () => setConnected(true);
    source.onerror = () => setConnected(false);
    source.addEventListener("order", (event) => {
      const payload = JSON.parse((event as MessageEvent).data) as {
        status: string;
        paymentStatus: string;
      };
      setStatus(payload.status);
      setPaymentStatus(payload.paymentStatus);
    });
    return () => source.close();
  }, [orderId]);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6">
      <div className="flex items-center justify-between">
        <span
          data-testid="order-status"
          className={`rounded-full px-3 py-1 text-sm font-semibold ${STATUS_STYLES[status] ?? "bg-slate-100 text-slate-700"}`}
        >
          {STATUS_LABELS[status] ?? status}
        </span>
        <span className="flex items-center gap-2 text-xs text-slate-500">
          <span
            className={`h-2 w-2 rounded-full ${connected ? "bg-emerald-500" : "bg-slate-300"}`}
          />
          {connected ? "Live updates on" : "Reconnecting…"}
        </span>
      </div>
      <p className="mt-3 text-sm text-slate-600">
        Gateway payment status: <span className="font-medium text-slate-900">{paymentStatus}</span>
      </p>
    </div>
  );
}
