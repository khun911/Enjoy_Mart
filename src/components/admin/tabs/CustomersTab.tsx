"use client";

import React, { useState } from "react";
import { useAdminQuery } from "../session";
import {
  Badge,
  Card,
  ListState,
  PageHeader,
  Pagination,
  SearchInput,
  Table,
  formatDate,
  formatMoney,
  queryString,
  td,
  useDebounced,
} from "../ui";
import type { Customer } from "../types";

export default function CustomersTab() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const q = useDebounced(search.trim());
  const customers = useAdminQuery<Customer[]>(`/customers${queryString({ q, page, limit: 15 })}`);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Customers"
        subtitle="Everyone who has an account or has placed an order, biggest spenders first."
        actions={<SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search name or email" />}
      />
      <Card>
        <ListState
          loading={customers.loading}
          error={customers.error}
          hasData={customers.data !== undefined}
          isEmpty={customers.data?.length === 0}
          emptyMessage="No customers yet."
          onRetry={customers.reload}
        >
          <Table head={["Customer", "Account", "Orders", "Total spent", "Last order"]}>
            {customers.data?.map((customer) => (
              <tr key={customer.email} className="hover:bg-slate-50">
                <td className={td}>
                  <div className="font-bold text-slate-900">{customer.name || "Guest"}</div>
                  <div className="text-[11px] text-slate-500">{customer.email}</div>
                </td>
                <td className={td}>
                  {customer.registered ? (
                    <Badge tone="blue">Registered{customer.joinedAt ? ` ${formatDate(customer.joinedAt)}` : ""}</Badge>
                  ) : (
                    <Badge>Guest checkout</Badge>
                  )}
                </td>
                <td className={td}>{customer.orders}</td>
                <td className={`${td} font-bold`}>{formatMoney(customer.totalSpent)}</td>
                <td className={td}>{customer.lastOrderAt ? formatDate(customer.lastOrderAt) : "Never"}</td>
              </tr>
            ))}
          </Table>
          <Pagination meta={customers.meta} onPage={setPage} />
        </ListState>
      </Card>
    </div>
  );
}
