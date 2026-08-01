"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/components/cart-context";
import { formatIDR } from "@/lib/money";

export default function CartPage() {
  const { lines, totalCents, setQuantity, removeItem } = useCart();

  if (lines.length === 0) {
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Your cart</h1>
        <p className="rounded-xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500">
          Your cart is empty. <Link href="/" className="text-indigo-600">Browse the catalog</Link>.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Your cart</h1>
      <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
        {lines.map((line) => (
          <li key={line.productId} className="flex items-center gap-4 p-4">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-100">
              <Image src={line.imageUrl} alt={line.name} fill className="object-cover" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-slate-900">{line.name}</p>
              <p className="text-sm text-slate-600">{formatIDR(line.priceCents)}</p>
            </div>
            <input
              type="number"
              min={1}
              max={20}
              value={line.quantity}
              aria-label={`Quantity for ${line.name}`}
              onChange={(event) => setQuantity(line.productId, Number(event.target.value))}
              className="w-16 rounded-lg border border-slate-300 px-2 py-1 text-sm"
            />
            <span className="w-28 text-right text-sm font-semibold text-slate-900">
              {formatIDR(line.priceCents * line.quantity)}
            </span>
            <button
              type="button"
              onClick={() => removeItem(line.productId)}
              className="text-sm text-slate-500 hover:text-red-600"
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4">
        <span className="text-sm text-slate-600">Total</span>
        <span data-testid="cart-total" className="text-lg font-semibold text-slate-900">
          {formatIDR(totalCents)}
        </span>
      </div>
      <Link
        href="/checkout"
        className="block rounded-lg bg-indigo-600 px-4 py-3 text-center text-sm font-medium text-white hover:bg-indigo-500"
      >
        Continue to checkout
      </Link>
    </div>
  );
}
