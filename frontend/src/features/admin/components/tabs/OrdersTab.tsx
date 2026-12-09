"use client";

import React, { useState } from "react";
import { useAdmin, useAdminQuery } from "../session";
import {
  Button,
  Card,
  ConfirmDialog,
  ListState,
  Modal,
  PageHeader,
  Pagination,
  SearchInput,
  Table,
  Tabs,
  formatDateTime,
  formatMoney,
  inputClass,
  queryString,
  td,
  useAction,
  useDebounced,
} from "../ui";
import { OrderStatusBadge, PaymentBadge } from "./OrderBadges";
import type { Order, OrderStatus, PaymentStatus } from "../types";

type Filter = OrderStatus | "All";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "All", label: "All" },
  { value: "Processing", label: "Processing" },
  { value: "In Transit", label: "In transit" },
  { value: "Delivered", label: "Delivered" },
  { value: "Cancelled", label: "Cancelled" },
];

// The server enforces the same steps.
const NEXT_STATUS: Record<OrderStatus, OrderStatus[]> = {
  Processing: ["In Transit", "Cancelled"],
  "In Transit": ["Delivered", "Cancelled"],
  Delivered: [],
  Cancelled: [],
};

const PAYMENT_LABEL: Record<string, string> = {
  qr: "QR code",
  visa: "Visa",
  mastercard: "Mastercard",
  paypal: "PayPal",
  applepay: "Apple Pay",
  cod: "Cash on delivery",
};

export default function OrdersTab() {
  const [filter, setFilter] = useState<Filter>("All");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Order | null>(null);
  const q = useDebounced(search.trim());

  const orders = useAdminQuery<Order[]>(
    `/orders${queryString({ status: filter === "All" ? "" : filter, q, page, limit: 15 })}`
  );

  return (
    <div className="space-y-5">
      <PageHeader title="Orders" subtitle="Follow each order from checkout to delivery." />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs label="Filter by status" options={FILTERS} value={filter} onChange={(v) => { setFilter(v); setPage(1); }} />
        <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search order, name or email" />
      </div>

      <Card>
        <ListState
          loading={orders.loading}
          error={orders.error}
          hasData={orders.data !== undefined}
          isEmpty={orders.data?.length === 0}
          emptyMessage="No orders match these filters."
          onRetry={orders.reload}
        >
          <Table head={["Order", "Customer", "Date", "Items", "Total", "Status", "Payment"]}>
            {orders.data?.map((order) => (
              <tr key={order.id} className="hover:bg-slate-50">
                <td className={td}>
                  <button type="button" onClick={() => setSelected(order)} className="cursor-pointer font-bold text-blue-600 hover:underline">
                    {order.id}
                  </button>
                </td>
                <td className={td}>
                  <div className="font-semibold text-slate-900">{order.name || "Guest"}</div>
                  <div className="text-[11px] text-slate-500">{order.email}</div>
                </td>
                <td className={td}>{formatDateTime(order.createdAt)}</td>
                <td className={td}>{order.items.reduce((sum, line) => sum + line.quantity, 0)}</td>
                <td className={`${td} font-bold`}>{formatMoney(order.total)}</td>
                <td className={td}><OrderStatusBadge status={order.status} /></td>
                <td className={td}><PaymentBadge status={order.paymentStatus} /></td>
              </tr>
            ))}
          </Table>
          <Pagination meta={orders.meta} onPage={setPage} />
        </ListState>
      </Card>

      {selected && (
        <OrderModal
          order={selected}
          onChange={(updated) => {
            setSelected(updated);
            orders.reload();
          }}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}

function OrderModal({
  order,
  onChange,
  onClose,
}: {
  order: Order;
  onChange: (order: Order) => void;
  onClose: () => void;
}) {
  const { request, refreshOverview } = useAdmin();
  const { busy, run } = useAction();
  const [confirmCancel, setConfirmCancel] = useState(false);

  const update = (body: { status?: OrderStatus; paymentStatus?: PaymentStatus }, success: string) =>
    run(async () => {
      const { data } = await request<Order>(`/orders/${order.id}`, { method: "PATCH", body });
      onChange(data);
      refreshOverview();
    }, success);

  const nextSteps = NEXT_STATUS[order.status];

  return (
    <>
      <Modal title={`Order ${order.id}`} onClose={onClose} wide>
        <div className="flex flex-wrap items-center gap-2">
          <OrderStatusBadge status={order.status} />
          <PaymentBadge status={order.paymentStatus} />
          <span className="text-[11px] font-medium text-slate-500">Placed {formatDateTime(order.createdAt)}</span>
        </div>

        <dl className="grid gap-3 text-xs sm:grid-cols-2">
          <div>
            <dt className="font-extrabold uppercase tracking-wider text-slate-400">Customer</dt>
            <dd className="mt-1 font-semibold text-slate-900">{order.name || "Guest"}</dd>
            <dd className="text-slate-500">{order.email}</dd>
          </div>
          <div>
            <dt className="font-extrabold uppercase tracking-wider text-slate-400">Ship to</dt>
            <dd className="mt-1 font-semibold text-slate-900">{order.shippingAddress}</dd>
          </div>
          <div>
            <dt className="font-extrabold uppercase tracking-wider text-slate-400">Payment method</dt>
            <dd className="mt-1 font-semibold text-slate-900">{PAYMENT_LABEL[order.paymentMethod] ?? order.paymentMethod}</dd>
          </div>
        </dl>

        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
          {order.items.map((line) => (
            <li key={line.id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs">
              <span className="min-w-0 truncate font-semibold text-slate-900">
                {line.quantity} × {line.name}
              </span>
              <span className="font-bold">{formatMoney(line.price * line.quantity)}</span>
            </li>
          ))}
        </ul>

        <dl className="ml-auto w-full max-w-xs space-y-1 text-xs">
          {[
            ["Subtotal", order.subtotal],
            ...(order.discount ? [[`Discount (${order.promoCode})`, -order.discount] as [string, number]] : []),
            ["Shipping", order.shipping],
            ["Tax", order.tax],
          ].map(([label, value]) => (
            <div key={label as string} className="flex justify-between text-slate-600">
              <dt>{label}</dt>
              <dd className="font-semibold">{formatMoney(value as number)}</dd>
            </div>
          ))}
          <div className="flex justify-between border-t border-slate-200 pt-1.5 text-sm font-black text-slate-900">
            <dt>Total</dt>
            <dd>{formatMoney(order.total)}</dd>
          </div>
        </dl>

        <div className="space-y-3 rounded-xl bg-slate-50 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-extrabold text-slate-700">Move order:</span>
            {nextSteps.length === 0 && <span className="text-xs font-medium text-slate-500">This order is closed.</span>}
            {nextSteps.map((status) =>
              status === "Cancelled" ? (
                <Button key={status} variant="danger" disabled={busy} onClick={() => setConfirmCancel(true)}>
                  Cancel order
                </Button>
              ) : (
                <Button key={status} variant="primary" disabled={busy} onClick={() => void update({ status }, `Order marked ${status}`)}>
                  Mark {status}
                </Button>
              )
            )}
          </div>
          <label className="flex flex-wrap items-center gap-2 text-xs font-extrabold text-slate-700">
            Payment:
            <select
              value={order.paymentStatus}
              disabled={busy}
              onChange={(event) => void update({ paymentStatus: event.target.value as PaymentStatus }, "Payment status saved")}
              className={`${inputClass} w-auto`}
            >
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
              <option value="refunded">Refunded</option>
            </select>
          </label>
        </div>
      </Modal>

      {confirmCancel && (
        <ConfirmDialog
          title="Cancel this order?"
          message="The items go back into stock. A cancelled order cannot be reopened."
          confirmLabel="Cancel order"
          loading={busy}
          onCancel={() => setConfirmCancel(false)}
          onConfirm={async () => {
            if (await update({ status: "Cancelled" }, "Order cancelled")) setConfirmCancel(false);
          }}
        />
      )}
    </>
  );
}
