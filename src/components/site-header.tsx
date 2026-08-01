"use client";

import Link from "next/link";
import { useCart } from "@/components/cart-context";

export function SiteHeader() {
  const { itemCount } = useCart();

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <Link href="/" className="text-lg font-semibold tracking-tight text-slate-900">
          Shop<span className="text-indigo-600">Wave</span>
        </Link>
        <nav className="flex items-center gap-6 text-sm font-medium text-slate-600">
          <Link href="/" className="hover:text-slate-900">
            Catalog
          </Link>
          <Link href="/cart" className="flex items-center gap-2 hover:text-slate-900">
            Cart
            <span
              data-testid="cart-count"
              className="rounded-full bg-indigo-600 px-2 py-0.5 text-xs font-semibold text-white"
            >
              {itemCount}
            </span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
