"use client";

import React from "react";
import { useAdmin } from "../session";
import {
  Button,
  Card,
  CardTitle,
  EmptyState,
  LoadingRows,
  PageHeader,
  StatCard,
  Table,
  Thumb,
  formatDateTime,
  formatMoney,
  td,
} from "../ui";
import { OrderStatusBadge, PaymentBadge } from "./OrderBadges";
import SalesChart from "./SalesChart";
import type { OrderStatus } from "../types";

const STATUSES: OrderStatus[] = ["Processing", "In Transit", "Delivered", "Cancelled"];

export default function OverviewTab({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const { overview, refreshOverview, user } = useAdmin();

  if (!overview) {
    return (
      <Card>
        <LoadingRows />
      </Card>
    );
  }
  const { kpis, inbox } = overview;
  const totalOrders = Math.max(kpis.orders, 1);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${user?.name.split(" ")[0]}`}
        subtitle="Live numbers from your store."
        actions={<Button onClick={refreshOverview}>Refresh</Button>}
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Paid revenue" value={formatMoney(kpis.paidRevenue)} hint={`${formatMoney(kpis.unpaidOrdersValue)} still unpaid`} />
        <StatCard label="Orders" value={String(kpis.orders)} hint={`${kpis.openOrders} open`} />
        <StatCard label="Average order" value={formatMoney(kpis.averageOrderValue)} hint={`${kpis.customers} customers`} />
        <StatCard label="Stock alerts" value={String(kpis.lowStock + kpis.outOfStock)} hint={`${kpis.outOfStock} out, ${kpis.lowStock} low of ${kpis.products}`} />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardTitle>Sales per day</CardTitle>
          <div className="p-5">
            <SalesChart days={overview.salesByDay} />
          </div>
        </Card>

        <Card>
          <CardTitle>Orders by status</CardTitle>
          <ul className="space-y-3 p-5">
            {STATUSES.map((status) => {
              const count = overview.ordersByStatus[status];
              return (
                <li key={status}>
                  <div className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-600">
                    <span>{status}</span>
                    <span className="font-extrabold text-slate-900">{count}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-blue-600" style={{ width: `${(count / totalOrders) * 100}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="grid grid-cols-2 gap-3 border-t border-slate-100 p-5 text-xs">
            <button type="button" onClick={() => onNavigate("Messages")} className="cursor-pointer rounded-xl bg-slate-50 p-3 text-left hover:bg-slate-100">
              <div className="text-lg font-black text-slate-900">{inbox.newMessages}</div>
              <div className="font-semibold text-slate-500">new messages</div>
            </button>
            <button type="button" onClick={() => onNavigate("Reviews")} className="cursor-pointer rounded-xl bg-slate-50 p-3 text-left hover:bg-slate-100">
              <div className="text-lg font-black text-slate-900">{inbox.pendingReviews}</div>
              <div className="font-semibold text-slate-500">reviews to approve</div>
            </button>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardTitle>Top products</CardTitle>
          {overview.topProducts.length === 0 ? (
            <EmptyState message="Sales will show up here after the first order." />
          ) : (
            <ul className="divide-y divide-slate-100">
              {overview.topProducts.map((product) => (
                <li key={product.id} className="flex items-center gap-3 px-5 py-3">
                  <Thumb src={product.image} alt="" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-bold text-slate-900">{product.name}</div>
                    <div className="text-[11px] font-medium text-slate-500">{product.units} sold</div>
                  </div>
                  <div className="text-xs font-extrabold text-slate-900">{formatMoney(product.sales)}</div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardTitle action={<Button onClick={() => onNavigate("Products")}>Manage stock</Button>}>Low stock</CardTitle>
          {overview.lowStock.length === 0 ? (
            <EmptyState message="Every product is well stocked." />
          ) : (
            <ul className="divide-y divide-slate-100">
              {overview.lowStock.map((product) => (
                <li key={product.id} className="flex items-center gap-3 px-5 py-3">
                  <Thumb src={product.image} alt="" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-bold text-slate-900">{product.name}</div>
                    <div className="text-[11px] font-medium text-slate-500">{product.sku}</div>
                  </div>
                  <div className={`text-xs font-extrabold ${product.stock === 0 ? "text-rose-600" : "text-amber-700"}`}>
                    {product.stock === 0 ? "Out" : `${product.stock} left`}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card>
        <CardTitle action={<Button onClick={() => onNavigate("Orders")}>All orders</Button>}>Recent orders</CardTitle>
        {overview.recentOrders.length === 0 ? (
          <EmptyState message="No orders yet." />
        ) : (
          <Table head={["Order", "Customer", "Date", "Total", "Status", "Payment"]}>
            {overview.recentOrders.map((order) => (
              <tr key={order.id}>
                <td className={`${td} font-bold text-slate-900`}>{order.id}</td>
                <td className={td}>{order.name || order.email}</td>
                <td className={td}>{formatDateTime(order.createdAt)}</td>
                <td className={`${td} font-bold`}>{formatMoney(order.total)}</td>
                <td className={td}><OrderStatusBadge status={order.status} /></td>
                <td className={td}><PaymentBadge status={order.paymentStatus} /></td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </div>
  );
}

