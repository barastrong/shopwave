export type CartLine = {
  productId: string;
  slug: string;
  name: string;
  priceCents: number;
  imageUrl: string;
  quantity: number;
};

const STORAGE_KEY = "shopwave.cart.v1";
const EMPTY: CartLine[] = [];

let lines: CartLine[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function notify() {
  for (const listener of listeners) listener();
}

function load() {
  loaded = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    lines = raw ? (JSON.parse(raw) as CartLine[]) : EMPTY;
  } catch {
    window.localStorage.removeItem(STORAGE_KEY);
    lines = EMPTY;
  }
}

/** Loading happens on first subscribe so the hydration render still matches the server HTML. */
export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (!loaded) {
    load();
    notify();
  }
  return () => {
    listeners.delete(listener);
  };
}

export function getSnapshot(): CartLine[] {
  return lines;
}

export function getServerSnapshot(): CartLine[] {
  return EMPTY;
}

function commit(next: CartLine[]) {
  lines = next;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  notify();
}

export function addItem(line: Omit<CartLine, "quantity">, quantity = 1) {
  const existing = lines.find((item) => item.productId === line.productId);
  commit(
    existing
      ? lines.map((item) =>
          item.productId === line.productId
            ? { ...item, quantity: item.quantity + quantity }
            : item,
        )
      : [...lines, { ...line, quantity }],
  );
}

export function setQuantity(productId: string, quantity: number) {
  commit(
    quantity <= 0
      ? lines.filter((item) => item.productId !== productId)
      : lines.map((item) => (item.productId === productId ? { ...item, quantity } : item)),
  );
}

export function removeItem(productId: string) {
  commit(lines.filter((item) => item.productId !== productId));
}

export function clear() {
  commit(EMPTY);
}
