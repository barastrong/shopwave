import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatIDR } from "@/lib/money";
import { MockCheckoutForm } from "@/components/mock-checkout-form";

export const dynamic = "force-dynamic";

export default async function HostedPaymentPage({
  params,
}: {
  params: Promise<{ ref: string }>;
}) {
  const { ref } = await params;
  const payment = await prisma.payment.findUnique({
    where: { providerRef: ref },
    include: { order: true },
  });
  if (!payment) notFound();

  return (
    <div className="mx-auto max-w-md space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
          Mock payment gateway
        </p>
        <h1 className="mt-1 text-2xl font-semibold text-slate-900">Confirm your payment</h1>
        <dl className="mt-6 space-y-3 text-sm">
          <div className="flex justify-between">
            <dt className="text-slate-600">Order</dt>
            <dd className="font-mono text-slate-900">{payment.orderId}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-600">Reference</dt>
            <dd className="font-mono text-slate-900">{payment.providerRef}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-600">Amount</dt>
            <dd className="text-lg font-semibold text-slate-900">
              {formatIDR(payment.amountCents)}
            </dd>
          </div>
        </dl>
      </div>
      <MockCheckoutForm providerRef={payment.providerRef} orderId={payment.orderId} />
      <p className="text-center text-xs text-slate-500">
        The gateway posts a signed webhook back to the store a few seconds after you choose an
        outcome, so the order page updates without a refresh.
      </p>
    </div>
  );
}
