"use client";

import React, { useState } from "react";
import { Mail } from "lucide-react";
import { useAdmin, useAdminQuery } from "../session";
import {
  Badge,
  Button,
  Card,
  ListState,
  PageHeader,
  Pagination,
  SearchInput,
  Tabs,
  formatDateTime,
  queryString,
  useAction,
  useDebounced,
} from "../ui";
import type { InboxMessage, MessageStatus } from "../types";

type Filter = MessageStatus | "all";

export default function MessagesTab() {
  const { request, refreshOverview, overview } = useAdmin();
  const { busy, run } = useAction();
  const [filter, setFilter] = useState<Filter>("new");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  // Kept as its own copy: a message leaves the "New" list once read, but should stay on screen.
  const [selected, setSelected] = useState<InboxMessage | null>(null);
  const q = useDebounced(search.trim());

  const messages = useAdminQuery<InboxMessage[]>(
    `/messages${queryString({ status: filter === "all" ? "" : filter, q, page, limit: 12 })}`
  );

  const setStatus = (message: InboxMessage, status: MessageStatus, success?: string) =>
    run(async () => {
      await request(`/messages/${message.id}`, { method: "PATCH", body: { status } });
      setSelected((current) => (current?.id === message.id ? { ...current, status } : current));
      messages.reload();
      refreshOverview();
    }, success);

  const open = (message: InboxMessage) => {
    setSelected(message);
    // Opening a new message counts as reading it.
    if (message.status === "new") void setStatus(message, "read");
  };

  return (
    <div className="space-y-5">
      <PageHeader title="Messages" subtitle="Questions sent through the contact form." />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          label="Filter by status"
          value={filter}
          onChange={(v) => { setFilter(v); setPage(1); setSelected(null); }}
          options={[
            { value: "new", label: "New", count: overview?.inbox.newMessages },
            { value: "read", label: "Read" },
            { value: "archived", label: "Archived" },
            { value: "all", label: "All" },
          ]}
        />
        <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search messages" />
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <ListState
            loading={messages.loading}
            error={messages.error}
            hasData={messages.data !== undefined}
            isEmpty={messages.data?.length === 0}
            emptyMessage={filter === "new" ? "Inbox zero. No new messages." : "No messages here."}
            onRetry={messages.reload}
          >
            <ul className="divide-y divide-slate-100">
              {messages.data?.map((message) => (
                <li key={message.id}>
                  <button
                    type="button"
                    onClick={() => open(message)}
                    aria-current={message.id === selected?.id}
                    className={`w-full cursor-pointer px-5 py-3.5 text-left transition hover:bg-slate-50 ${message.id === selected?.id ? "bg-blue-50/60" : ""}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-extrabold text-slate-900">{message.name}</span>
                      {message.status === "new" && <Badge tone="blue">New</Badge>}
                    </div>
                    <div className="mt-0.5 truncate text-xs font-semibold text-slate-700">{message.subject}</div>
                    <div className="mt-0.5 text-[11px] text-slate-400">{formatDateTime(message.createdAt)}</div>
                  </button>
                </li>
              ))}
            </ul>
            <Pagination meta={messages.meta} onPage={setPage} />
          </ListState>
        </Card>

        <Card className="lg:col-span-3">
          {selected ? (
            <div className="space-y-4 p-5">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">{selected.subject}</h3>
                <p className="mt-1 text-xs text-slate-500">
                  From <strong className="text-slate-700">{selected.name}</strong> ({selected.email}) · {formatDateTime(selected.createdAt)}
                </p>
              </div>
              {/* Plain text only: the message is whatever a visitor typed. */}
              <p className="whitespace-pre-wrap break-words rounded-xl bg-slate-50 p-4 text-xs leading-relaxed text-slate-800">
                {selected.message}
              </p>
              <div className="flex flex-wrap gap-2">
                <a
                  href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject}`)}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-700"
                >
                  <Mail className="h-3.5 w-3.5" /> Reply by email
                </a>
                {selected.status !== "archived" && (
                  <Button disabled={busy} onClick={() => void setStatus(selected, "archived", "Message archived")}>Archive</Button>
                )}
                {selected.status !== "new" && (
                  <Button disabled={busy} onClick={() => void setStatus(selected, "new", "Marked as new")}>Mark as new</Button>
                )}
              </div>
            </div>
          ) : (
            <p className="p-10 text-center text-xs font-semibold text-slate-400">Choose a message to read it.</p>
          )}
        </Card>
      </div>
    </div>
  );
}
