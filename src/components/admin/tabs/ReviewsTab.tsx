"use client";

import React, { useState } from "react";
import { Star } from "lucide-react";
import { useAdmin, useAdminQuery } from "../session";
import {
  Badge,
  Button,
  Card,
  ListState,
  PageHeader,
  Pagination,
  Tabs,
  formatDate,
  queryString,
  useAction,
} from "../ui";
import type { Review, ReviewStatus } from "../types";

type Filter = ReviewStatus | "all";
const TONE = { Published: "green", Pending: "amber", Flagged: "red" } as const;

export default function ReviewsTab() {
  const { request, refreshOverview, overview } = useAdmin();
  const { busy, run } = useAction();
  const [filter, setFilter] = useState<Filter>("Pending");
  const [page, setPage] = useState(1);
  const reviews = useAdminQuery<Review[]>(`/reviews${queryString({ status: filter === "all" ? "" : filter, page, limit: 10 })}`);

  const moderate = (review: Review, status: ReviewStatus) =>
    run(async () => {
      await request(`/reviews/${review.id}`, { method: "PATCH", body: { status } });
      reviews.reload();
      refreshOverview();
    }, status === "Published" ? "Review published" : `Review marked ${status.toLowerCase()}`);

  return (
    <div className="space-y-5">
      <PageHeader title="Reviews" subtitle="Customer reviews appear in the shop only after you publish them." />
      <Tabs
        label="Filter by status"
        value={filter}
        onChange={(v) => { setFilter(v); setPage(1); }}
        options={[
          { value: "Pending", label: "To approve", count: overview?.inbox.pendingReviews },
          { value: "Published", label: "Published" },
          { value: "Flagged", label: "Flagged" },
          { value: "all", label: "All" },
        ]}
      />
      <Card>
        <ListState
          loading={reviews.loading}
          error={reviews.error}
          hasData={reviews.data !== undefined}
          isEmpty={reviews.data?.length === 0}
          emptyMessage="No reviews here."
          onRetry={reviews.reload}
        >
          <ul className="divide-y divide-slate-100">
            {reviews.data?.map((review) => (
              <li key={review.id} className="space-y-2 px-5 py-4">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-extrabold text-slate-900">{review.clientName}</span>
                  <span className="text-slate-400">on</span>
                  <span className="font-semibold text-slate-700">{review.productName}</span>
                  <Badge tone={TONE[review.status]}>{review.status}</Badge>
                  {review.verifiedPurchase && <Badge tone="blue">Verified purchase</Badge>}
                  <span className="ml-auto text-[11px] text-slate-400">{formatDate(review.date)}</span>
                </div>
                <div className="flex items-center gap-0.5" role="img" aria-label={`${review.rating} out of 5 stars`}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} className={`h-3.5 w-3.5 ${n <= review.rating ? "fill-amber-400 text-amber-400" : "text-slate-300"}`} />
                  ))}
                </div>
                <p className="whitespace-pre-wrap break-words text-xs leading-relaxed text-slate-700">{review.comment}</p>
                <div className="flex gap-2">
                  {review.status !== "Published" && (
                    <Button variant="primary" disabled={busy} onClick={() => void moderate(review, "Published")}>Publish</Button>
                  )}
                  {review.status !== "Flagged" && (
                    <Button disabled={busy} onClick={() => void moderate(review, "Flagged")}>Flag</Button>
                  )}
                  {review.status !== "Pending" && (
                    <Button variant="ghost" disabled={busy} onClick={() => void moderate(review, "Pending")}>Back to pending</Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <Pagination meta={reviews.meta} onPage={setPage} />
        </ListState>
      </Card>
    </div>
  );
}
