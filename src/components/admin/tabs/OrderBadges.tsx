import React from "react";
import { Badge, type Tone } from "../ui";
import type { OrderStatus, PaymentStatus, StockStatus } from "../types";

const ORDER_TONE: Record<OrderStatus, Tone> = {
  Processing: "amber",
  "In Transit": "blue",
  Delivered: "green",
  Cancelled: "slate",
};
const PAYMENT_TONE: Record<PaymentStatus, Tone> = { pending: "amber", paid: "green", refunded: "slate" };
const STOCK: Record<StockStatus, { tone: Tone; label: string }> = {
  in: { tone: "green", label: "In stock" },
  low: { tone: "amber", label: "Low stock" },
  out: { tone: "red", label: "Out of stock" },
};

export const OrderStatusBadge = ({ status }: { status: OrderStatus }) => (
  <Badge tone={ORDER_TONE[status]}>{status}</Badge>
);

export const PaymentBadge = ({ status }: { status: PaymentStatus }) => (
  <Badge tone={PAYMENT_TONE[status]}>{status === "pending" ? "Payment pending" : status}</Badge>
);

export const StockBadge = ({ status }: { status: StockStatus }) => (
  <Badge tone={STOCK[status].tone}>{STOCK[status].label}</Badge>
);
