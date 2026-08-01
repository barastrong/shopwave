"use client";

import { useState } from "react";
import { useCart, type CartLine } from "@/components/cart-context";

export function AddToCartButton({ product }: { product: Omit<CartLine, "quantity"> }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  return (
    <button
      type="button"
      onClick={() => {
        addItem(product);
        setAdded(true);
        setTimeout(() => setAdded(false), 1500);
      }}
      className="w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700"
    >
      {added ? "Added to cart" : "Add to cart"}
    </button>
  );
}
