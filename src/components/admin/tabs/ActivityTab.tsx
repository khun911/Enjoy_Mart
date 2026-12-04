"use client";

import React, { useState } from "react";
import { useAdminQuery } from "../session";
import { Badge, Card, ListState, PageHeader, Pagination, Table, formatDateTime, queryString, td, type Tone } from "../ui";
import type { AuditEntry } from "../types";

const ACTIONS: Record<string, { label: string; tone: Tone }> = {
  "admin.login": { label: "Signed in", tone: "slate" },
  "admin.login_failed": { label: "Failed sign-in", tone: "red" },
  "admin.logout": { label: "Signed out", tone: "slate" },
  "product.create": { label: "Product added", tone: "green" },
  "product.update": { label: "Product edited", tone: "blue" },
  "product.delete": { label: "Product deleted", tone: "red" },
  "order.update": { label: "Order updated", tone: "blue" },
  "review.moderate": { label: "Review moderated", tone: "blue" },
};

export default function ActivityTab() {
  const [page, setPage] = useState(1);
  const log = useAdminQuery<AuditEntry[]>(`/audit${queryString({ page, limit: 20 })}`);

  return (
    <div className="space-y-5">
      <PageHeader title="Activity log" subtitle="Who signed in and what they changed. Newest first; the last 2,000 events are kept." />
      <Card>
        <ListState
          loading={log.loading}
          error={log.error}
          hasData={log.data !== undefined}
          isEmpty={log.data?.length === 0}
          emptyMessage="Nothing has happened yet."
          onRetry={log.reload}
        >
          <Table head={["When", "Who", "What", "Item", "Details", "Address"]}>
            {log.data?.map((entry) => {
              const action = ACTIONS[entry.action] ?? { label: entry.action, tone: "slate" as Tone };
              return (
                <tr key={entry.id} className="hover:bg-slate-50">
                  <td className={`${td} whitespace-nowrap`}>{formatDateTime(entry.at)}</td>
                  <td className={td}>{entry.actor ?? "Unknown"}</td>
                  <td className={td}><Badge tone={action.tone}>{action.label}</Badge></td>
                  <td className={`${td} max-w-[160px] truncate`}>{entry.target ?? "-"}</td>
                  <td className={`${td} max-w-[260px] truncate`} title={entry.detail ?? undefined}>{entry.detail ?? "-"}</td>
                  <td className={`${td} whitespace-nowrap text-slate-500`}>{entry.ip}</td>
                </tr>
              );
            })}
          </Table>
          <Pagination meta={log.meta} onPage={setPage} />
        </ListState>
      </Card>
    </div>
  );
}
