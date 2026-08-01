"use client";

import { useSyncExternalStore } from "react";
import {
  addItem,
  clear,
  getServerSnapshot,
  getSnapshot,
  removeItem,
  setQuantity,
  subscribe,
  type CartLine,
} from "@/lib/cart-store";

export type { CartLine };

export function useCart() {
  const lines = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return {
    lines,
    itemCount: lines.reduce((total, line) => total + line.quantity, 0),
    totalCents: lines.reduce((total, line) => total + line.priceCents * line.quantity, 0),
    addItem,
    setQuantity,
    removeItem,
    clear,
  };
}
