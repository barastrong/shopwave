import { EventEmitter } from "node:events";

export type OrderEvent = {
  orderId: string;
  status: string;
  paymentStatus: string;
  updatedAt: string;
};

const globalForBus = globalThis as unknown as { orderBus?: EventEmitter };

export const orderBus = globalForBus.orderBus ?? new EventEmitter();
orderBus.setMaxListeners(0);

if (process.env.NODE_ENV !== "production") {
  globalForBus.orderBus = orderBus;
}

export function orderChannel(orderId: string): string {
  return `order:${orderId}`;
}

export function publishOrderEvent(event: OrderEvent): void {
  orderBus.emit(orderChannel(event.orderId), event);
}
