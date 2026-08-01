"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Outcome = "PAID" | "FAILED" | "EXPIRED";

const OUTCOMES: { value: Outcome; label: string; className: string }[] = [
  { value: "PAID", label: "Pay now", className: "bg-indigo-600 hover:bg-indigo-500" },
  { value: "FAILED", label: "Simulate failed payment", className: "bg-slate-700 hover:bg-slate-600" },
  { value: "EXPIRED", label: "Simulate expired payment", className: "bg-slate-500 hover:bg-slate-400" },
];

export function MockCheckoutForm({
  providerRef,
  orderId,
}: {
  providerRef: string;
  orderId: string;
}) {
  const router = useRouter();
  const [pending, setPending] = useState<Outcome | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function trigger(outcome: Outcome) {
    setPending(outcome);
    setError(null);
    const response = await fetch(`/api/payments/${providerRef}/simulate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ outcome }),
    });
    if (!response.ok) {
      setError("Gateway rejected the request");
      setPending(null);
      return;
    }
    router.push(`/orders/${orderId}`);
  }

  return (
    <div className="space-y-3">
      {OUTCOMES.map((outcome) => (
        <button
          key={outcome.value}
          type="button"
          disabled={pending !== null}
          onClick={() => trigger(outcome.value)}
          className={`w-full rounded-lg px-4 py-3 text-sm font-medium text-white transition disabled:opacity-60 ${outcome.className}`}
        >
          {pending === outcome.value ? "Contacting gateway…" : outcome.label}
        </button>
      ))}
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
